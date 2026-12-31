/**
 * The chat box as a lesson search, without AI (spec section 7): find the topic
 * the student named — an exact topic or subtopic first, then a search alias,
 * and only then part of a lesson title — show its learning and practice
 * lessons (up to four), and fill up to eight with the regular suggestions.
 * Nothing found: say so, and keep the regular suggestions. Never invents a
 * topic. A one-off search doesn't change the student's plan.
 *
 * @fileType utility
 * @domain lessons
 * @ai-summary Rule-based lesson search: normalize the query, match topic → alias → title, learning + practice first, filled with recommendations
 */

import { makeContext, isDone } from './lessonFacts'
import { recommendLessons } from './recommendLessons'
import type { RecInput, RecLesson, Recommendation } from './types'

/** What a lesson can be found by, besides its plan fields. */
export interface SearchableLesson {
  id: string
  title: string
  /** Its chapter's title: the topic name. */
  topicTitle: string
  searchAliases: readonly string[]
}

export interface LessonSearchResult {
  /** False when nothing matched: the results are the regular suggestions. */
  matched: boolean
  /** The lessons the query named (up to four), learning and practice first. */
  matches: Recommendation[]
  /** The first eight to show: the matches, then the regular suggestions. */
  results: Recommendation[]
}

/** Matches shown before the regular suggestions fill the list. */
const MATCH_LIMIT = 4

/** Words that carry no topic: "אנחנו לומדים עכשיו טרפז" → "טרפז". */
const FILLER_WORDS = new Set([
  'אני',
  'אנחנו',
  'לומד',
  'לומדת',
  'לומדים',
  'למדנו',
  'ללמוד',
  'לתרגל',
  'תרגול',
  'עכשיו',
  'כרגע',
  'היום',
  'בכיתה',
  'כיתה',
  'את',
  'על',
  'של',
  'עם',
  'מה',
  'איך',
  'רוצה',
  'רוצים',
  'נושא',
  'הנושא',
  'שיעור',
  'שיעורים',
  'we',
  'i',
  'are',
  'am',
  'learning',
  'learn',
  'practice',
  'now',
  'today',
  'the',
  'a',
  'an',
  'in',
  'class',
  'about',
  'lesson',
  'topic',
  'want',
  'to',
])

/** Lower-cased, punctuation and hyphens as spaces, filler words dropped. */
export function normalizeQuery(text: string): string {
  return text
    .toLowerCase()
    .replace(/[-–—_־"'״׳?!.,:;()]/g, ' ')
    .split(/\s+/)
    .filter((word) => word && !FILLER_WORDS.has(word))
    .join(' ')
}

/** "הטרפז" / "בטרפז" → "טרפז": a word with a one-letter Hebrew prefix, for a second try. */
const withoutPrefixes = (q: string): string =>
  q
    .split(' ')
    .map((word) => (word.length >= 4 && /^[הבלומשו]/.test(word) ? word.slice(1) : word))
    .join(' ')

type Finder = (q: string) => RecLesson[]

/** The lessons the query names, by the spec's order of trust; empty for none. */
function findMatches(
  lessons: readonly RecLesson[],
  searchable: ReadonlyMap<string, SearchableLesson>,
  parentTopicLabels: Readonly<Record<string, string>>,
  query: string,
): RecLesson[] {
  const names = (l: RecLesson) => searchable.get(l.id)
  const aliasesOf = (l: RecLesson) => (names(l)?.searchAliases ?? []).map(normalizeQuery)
  /** A matched lesson stands for its subtopic when it has one. */
  const expand = (hits: RecLesson[]) => {
    const subtopics = new Set(hits.map((l) => l.subtopic).filter((s) => s !== null))
    return lessons.filter(
      (l) =>
        hits.includes(l) ||
        (l.subtopic !== null && subtopics.has(l.subtopic)) ||
        l.relatedSubtopics.some((s) => subtopics.has(s)),
    )
  }

  const finders: Finder[] = [
    // Exact topic or subtopic name.
    (q) => {
      const parent = Object.entries(parentTopicLabels).find(
        ([, label]) => normalizeQuery(label) === q,
      )
      if (parent) return lessons.filter((l) => l.parentTopic === parent[0])
      const topic = lessons.filter((l) => normalizeQuery(names(l)?.topicTitle ?? '') === q)
      if (topic.length > 0) return topic
      return expand(lessons.filter((l) => aliasesOf(l).includes(q)))
    },
    // A search alias or alternative name.
    (q) =>
      expand(
        lessons.filter((l) =>
          aliasesOf(l).some(
            (alias) => alias.length >= 3 && (alias.includes(q) || q.includes(alias)),
          ),
        ),
      ),
    // Part of a lesson title.
    (q) => lessons.filter((l) => normalizeQuery(names(l)?.title ?? '').includes(q)),
  ]

  for (const q of [query, withoutPrefixes(query)]) {
    if (!q) continue
    for (const find of finders) {
      const hits = find(q)
      if (hits.length > 0) return hits
    }
  }
  return []
}

export function searchLessons(
  input: RecInput,
  query: string,
  searchable: readonly SearchableLesson[],
  parentTopicLabels: Readonly<Record<string, string>> = {},
): LessonSearchResult {
  const ctx = makeContext(input)
  const recommended = recommendLessons(input)
  const regular = [...recommended.top, ...recommended.more]
  const q = normalizeQuery(query)
  const hits = q
    ? findMatches(ctx.lessons, new Map(searchable.map((s) => [s.id, s])), parentTopicLabels, q)
    : []
  if (hits.length === 0) return { matched: false, matches: [], results: regular }

  // Learning and practice side by side, unfinished first, then exams.
  const ranked = (type: RecLesson['type']) =>
    hits
      .filter((l) => l.type === type)
      .sort((a, b) => Number(isDone(ctx, a)) - Number(isDone(ctx, b)) || a.order - b.order)
  const learning = ranked('learning')
  const practice = ranked('practice')
  const paired = Array.from({ length: Math.max(learning.length, practice.length) }, (_, i) => [
    learning[i],
    practice[i],
  ])
    .flat()
    .filter((l): l is RecLesson => l !== undefined)
  const matches = [...paired, ...ranked('exam')]
    .slice(0, MATCH_LIMIT)
    .map((l): Recommendation => ({ id: l.id, reasons: ['request'] }))

  const shown = new Set(matches.map((m) => m.id))
  const fill = [...regular, ...recommended.rest].filter((r) => !shown.has(r.id))
  return {
    matched: true,
    matches,
    results: [...matches, ...fill].slice(0, ctx.params.top + ctx.params.more),
  }
}
