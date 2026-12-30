/**
 * The rule-based lesson recommender, checked against the spec's acceptance
 * scenarios (אפיון מנגנון המלצות, section 9) on a small grade-9 course: algebra
 * and geometry moving side by side, learning lessons with their practice.
 */
import { describe, expect, it } from 'vitest'

import { findMetadataGaps } from '@/lib/lesson-recommendations/metadataGaps'
import { recommendLessons } from '@/lib/lesson-recommendations/recommendLessons'
import { schoolWeekOf } from '@/lib/lesson-recommendations/schoolWeek'
import { normalizeQuery, searchLessons } from '@/lib/lesson-recommendations/searchLessons'
import {
  DEFAULT_PARALLEL_TOPICS,
  type RecInput,
  type RecLesson,
  type RecProgress,
} from '@/lib/lesson-recommendations/types'
import { lessonsByDate, lessonsByTopic, parentTopicsOf } from '@/lib/lesson-recommendations/views'

let nextOrder = 0
const lesson = (id: string, patch: Partial<RecLesson>): RecLesson => ({
  id,
  type: 'learning',
  parentTopic: 'algebra',
  subtopic: null,
  relatedSubtopics: [],
  topic: 'ch-alg',
  week: null,
  order: nextOrder++,
  openable: true,
  ...patch,
})

const alg = (id: string, week: number, subtopic: string, type: RecLesson['type'] = 'learning') =>
  lesson(id, { week, subtopic, type })
const geo = (id: string, week: number, subtopic: string, type: RecLesson['type'] = 'learning') =>
  lesson(id, { week, subtopic, type, parentTopic: 'geometry', topic: 'ch-geo' })

/** Mid-December is week 15 of the school year. */
const MID_DECEMBER = 15

const COURSE: RecLesson[] = [
  alg('a1', 12, 'EQ1'),
  alg('a1p', 12, 'EQ1', 'practice'),
  alg('a2', 14, 'EQ2'),
  alg('a2p', 14, 'EQ2', 'practice'),
  alg('a3', 15, 'EQ3'),
  alg('a3p', 15, 'EQ3', 'practice'),
  alg('a4', 16, 'EQ4'),
  alg('e1', 16, 'EQ4', 'exam'),
  alg('a5', 17, 'EQ5'),
  alg('a6', 20, 'EQ6'),
  geo('g1', 13, 'PARALLELOGRAM'),
  geo('g1p', 13, 'PARALLELOGRAM', 'practice'),
  geo('g2', 15, 'TRAPEZOID'),
  geo('g2p', 16, 'TRAPEZOID', 'practice'),
  geo('g3', 18, 'RHOMBUS'),
  geo('g4', 22, 'KITE'),
  // No plan slot.
  lesson('u1', { parentTopic: 'geometry', topic: 'ch-circle', subtopic: 'CIRCLE' }),
  // "Coming soon".
  geo('soon', 15, 'SOON', 'learning'),
].map((l) => (l.id === 'soon' ? { ...l, openable: false } : l))

const input = (patch: Partial<RecInput> = {}): RecInput => ({
  lessons: COURSE,
  progress: {},
  week: MID_DECEMBER,
  parallelTopics: DEFAULT_PARALLEL_TOPICS,
  exam: null,
  ...patch,
})

const ids = (list: Array<{ id: string }>) => list.map((r) => r.id)
const shown = (data: RecInput) => {
  const { top, more } = recommendLessons(data)
  return [...ids(top), ...ids(more)]
}
const done: RecProgress = { percent: 100, lastOpenedAt: '2026-12-01T10:00:00.000Z' }

describe('schoolWeekOf', () => {
  it('places dates on the 40-week school year', () => {
    expect(schoolWeekOf(new Date(2026, 8, 1))).toBe(1)
    expect(schoolWeekOf(new Date(2026, 11, 15))).toBe(MID_DECEMBER)
    expect(schoolWeekOf(new Date(2027, 5, 30))).toBe(40)
  })

  it('puts July at the end of the year and August at its start', () => {
    expect(schoolWeekOf(new Date(2027, 6, 10))).toBe(40)
    expect(schoolWeekOf(new Date(2027, 7, 10))).toBe(1)
  })
})

describe('recommendLessons — the spec scenarios', () => {
  it('gives a new student in mid-December eight suggestions by date and parent topic', () => {
    const { top, more } = recommendLessons(input())
    expect(top).toHaveLength(4)
    expect(more).toHaveLength(4)
    // One leading lesson per parallel topic — this week's — then its practice.
    expect(ids(top).slice(0, 3)).toEqual(['a3', 'g2', 'a3p'])
    expect(top[0].reasons).toEqual(expect.arrayContaining(['date', 'parentTopic']))
  })

  it('suggests geometry too for a student only learning algebra', () => {
    const progress = {
      a1: done,
      a2: done,
      a3: { percent: 40, lastOpenedAt: '2026-12-14T10:00:00.000Z' },
    }
    const top = ids(recommendLessons(input({ progress })).top)
    expect(top).toContain('a3')
    expect(top.some((id) => id.startsWith('g'))).toBe(true)
  })

  it('brings back a lesson stopped half-way, next to the other parent topic', () => {
    const progress = { a6: { percent: 50, lastOpenedAt: '2026-12-14T10:00:00.000Z' } }
    const { top } = recommendLessons(input({ progress }))
    expect(ids(top)).toContain('a6')
    expect(top.find((r) => r.id === 'a6')?.reasons).toContain('continue')
    expect(ids(top)).toContain('g2')
  })

  it('prefers a lesson begun in the window over a new one', () => {
    const progress = { g1: { percent: 30, lastOpenedAt: '2026-12-10T10:00:00.000Z' } }
    expect(ids(recommendLessons(input({ progress })).top).slice(0, 2)).toContain('g1')
  })

  it('suggests the missing practice before new material once the week is done', () => {
    const progress = { a3: done, g2: done }
    const top = ids(recommendLessons(input({ progress })).top)
    expect(top.slice(0, 2).sort()).toEqual(['a3p', 'g2p'])
    expect(top).not.toContain('a3')
  })

  it('shows at least one lesson on an exam a while away', () => {
    const exam = { daysUntil: 20, topics: ['ch-circle'] }
    const { top, more } = recommendLessons(input({ exam }))
    expect(ids(top)).not.toContain('u1')
    expect(ids(more)).toContain('u1')
    expect(more.find((r) => r.id === 'u1')?.reasons).toContain('exam')
  })

  it('moves the exam into the leading four when it is close', () => {
    const exam = { daysUntil: 3, topics: ['ch-circle'] }
    expect(ids(recommendLessons(input({ exam })).top)).toContain('u1')
  })

  it("uses the course's exam lessons when the exam's topics aren't known", () => {
    const exam = { daysUntil: 3, topics: [] }
    expect(ids(recommendLessons(input({ exam })).top)).toContain('e1')
  })

  it('never suggests a finished or unavailable lesson', () => {
    const progress = { a3: done }
    const all = recommendLessons(input({ progress }))
    const every = [...all.top, ...all.more, ...all.rest].map((r) => r.id)
    expect(every).not.toContain('a3')
    expect(every).not.toContain('soon')
  })

  it("doesn't rank a lesson with no plan slot by date, but brings it in by activity", () => {
    expect(shown(input())).not.toContain('u1')
    const progress = { u1: { percent: 20, lastOpenedAt: '2026-12-14T10:00:00.000Z' } }
    expect(shown(input({ progress }))).toContain('u1')
  })

  it('lists every unfinished lesson once across the shown list and "show more"', () => {
    const progress = { a1: done, g1: done }
    const all = recommendLessons(input({ progress }))
    const every = [...all.top, ...all.more, ...all.rest].map((r) => r.id)
    const unfinished = COURSE.filter((l) => l.openable && !['a1', 'g1'].includes(l.id))
    expect(new Set(every).size).toBe(every.length)
    expect([...every].sort()).toEqual(unfinished.map((l) => l.id).sort())
  })

  it('returns the same list for the same data, whatever order the lessons come in', () => {
    const progress = { a2: { percent: 60, lastOpenedAt: '2026-12-12T10:00:00.000Z' } }
    const first = recommendLessons(input({ progress }))
    expect(recommendLessons(input({ progress }))).toEqual(first)
    expect(recommendLessons(input({ progress, lessons: [...COURSE].reverse() }))).toEqual(first)
  })

  it('still suggests by date for a course not mapped to parent topics yet', () => {
    const lessons = COURSE.map((l) => ({ ...l, parentTopic: null }))
    const list = shown(input({ lessons }))
    expect(list).toHaveLength(8)
    expect(list[0]).toBe('a3')
  })
})

describe('views', () => {
  it('lists planned lessons closest to today first, leaving out unplanned ones', () => {
    const byDate = ids(lessonsByDate(input()))
    expect(byDate.slice(0, 2)).toEqual(['a3', 'a3p'])
    expect(byDate).not.toContain('u1')
  })

  it("lists one parent topic's lessons in course order, planned or not", () => {
    expect(ids(lessonsByTopic(input(), 'geometry'))).toEqual([
      'g1',
      'g1p',
      'g2',
      'g2p',
      'g3',
      'g4',
      'u1',
    ])
    expect(parentTopicsOf(input())).toEqual(['algebra', 'geometry'])
  })
})

describe('searchLessons', () => {
  const searchable = [
    { id: 'g2', title: 'טרפז – תכונות', topicTitle: 'מרובעים', searchAliases: ['טרפז', 'טרפזים'] },
    { id: 'g2p', title: 'תרגול טרפזים', topicTitle: 'מרובעים', searchAliases: [] },
    { id: 'u1', title: 'המעגל', topicTitle: 'מעגל', searchAliases: ['מעגלים'] },
    { id: 'a5', title: 'משוואות ריבועיות', topicTitle: 'משוואות', searchAliases: [] },
  ]

  it('strips the filler words from a sentence', () => {
    expect(normalizeQuery('אנחנו לומדים עכשיו טרפז')).toBe('טרפז')
    expect(normalizeQuery('  Trapezoid-Properties ')).toBe('trapezoid properties')
  })

  it('shows the learning and practice lessons of the named subtopic, then the date suggestions', () => {
    const { matched, results } = searchLessons(input(), 'אנחנו לומדים עכשיו טרפז', searchable)
    expect(matched).toBe(true)
    expect(ids(results).slice(0, 2)).toEqual(['g2', 'g2p'])
    expect(results[0].reasons).toEqual(['request'])
    expect(results).toHaveLength(8)
    expect(ids(results)).toContain('a3')
    expect(new Set(ids(results)).size).toBe(8)
  })

  it('finds a lesson with no plan slot by its topic name', () => {
    expect(ids(searchLessons(input(), 'מעגל', searchable).results)[0]).toBe('u1')
  })

  it('reads past a one-letter prefix', () => {
    expect(ids(searchLessons(input(), 'בטרפזים', searchable).results)[0]).toBe('g2')
  })

  it('falls back to part of a lesson title', () => {
    expect(ids(searchLessons(input(), 'ריבועיות', searchable).results)[0]).toBe('a5')
  })

  it('keeps the regular suggestions when nothing matches', () => {
    const { matched, results } = searchLessons(input(), 'אסטרונומיה', searchable)
    expect(matched).toBe(false)
    expect(ids(results)).toEqual(shown(input()))
  })
})

describe('findMetadataGaps', () => {
  const report = (lessons: RecLesson[]) =>
    findMetadataGaps(lessons.map((l) => ({ ...l, title: l.id, chapterTitle: l.topic })))

  it('lists lessons missing a parent topic, subtopic or plan slot', () => {
    const gaps = report([
      lesson('ok', { week: 3, subtopic: 'EQ' }),
      lesson('bare', { parentTopic: null }),
      lesson('exam', { type: 'exam', week: 5 }),
    ])
    expect(gaps.missing.map((g) => [g.id, g.fields])).toEqual([
      ['bare', ['parentTopic', 'subtopic', 'recommendedTiming']],
    ])
  })

  it('pairs learning and practice by subtopic, related subtopics included', () => {
    const gaps = report([
      lesson('l1', { subtopic: 'EQ', week: 1 }),
      lesson('p1', { subtopic: 'EQ', type: 'practice', week: 1 }),
      lesson('l2', { subtopic: 'LONE', week: 1 }),
      lesson('p2', { subtopic: 'MIX', relatedSubtopics: ['L3'], type: 'practice', week: 1 }),
      lesson('l3', { subtopic: 'L3', week: 1 }),
    ])
    expect(gaps.learningWithoutPractice.map((g) => g.id)).toEqual(['l2'])
    expect(gaps.practiceWithoutLearning.map((g) => g.id)).toEqual(['p2'])
  })
})
