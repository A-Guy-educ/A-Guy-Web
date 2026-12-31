/**
 * "המלצות המורה" (spec section 6): from the candidate pool, four leading picks
 * and four more options, then the rest in order for "show more".
 *
 * - Top 1–2: an unfinished lesson in each of the two relevant parallel parent
 *   topics — one begun in the date window, else one planned for this week,
 *   else missing practice for what was just learned, else the nearest by date.
 *   Neither topic has a fixed priority.
 * - Top 3: unfinished practice tied to those picks or to recent activity;
 *   else practice nearest by date.
 * - Top 4: an upcoming exam's topic when the exam is close; else the lesson
 *   the student last worked on, or what follows it.
 * - Then: unfinished work and the exam if not shown yet, then the rest of the
 *   pool by date, then — when the pool runs short — other unfinished lessons,
 *   missing practice before new material.
 *
 * Deterministic: no randomness, a stable tie-break (see compareLessons).
 *
 * @fileType utility
 * @domain lessons
 * @ai-summary Rule-based 4+4 lesson recommendations with reasons; same data → same list
 */

import { type Candidates, buildCandidates, dateWindow, lessonsByTrack } from './candidates'
import {
  type RecContext,
  compareLessons,
  distance,
  isDone,
  isRelatedPractice,
  isStarted,
  makeContext,
  openedAt,
} from './lessonFacts'
import type {
  RecInput,
  RecLesson,
  Recommendation,
  RecommendationList,
  RecommendationReason,
} from './types'

/** Parallel topics that get a leading pick. */
const LEADING_TRACKS = 2

interface Ranked {
  lesson: RecLesson
  /** Lower is better; see bestInTrack. */
  tier: number
}

/** The best unfinished lesson of one parent topic, and how strong a pick it is. */
function bestInTrack(ctx: RecContext, candidates: Candidates, track: string): Ranked | null {
  const lessons = lessonsByTrack(ctx).get(track) ?? []
  const open = lessons.filter((l) => !isDone(ctx, l) && l.type !== 'exam')
  const inWindow = (l: RecLesson) => candidates.get(l.id)?.has('date') ?? false
  const doneLearning = dateWindow(ctx, lessons).filter(
    (l) => l.type === 'learning' && isDone(ctx, l),
  )
  const tiers: Array<(l: RecLesson) => boolean> = [
    (l) => isStarted(ctx, l) && inWindow(l),
    (l) => l.week === ctx.input.week,
    (l) => doneLearning.some((learning) => isRelatedPractice(learning, l)),
    () => true,
  ]
  const compare = compareLessons(ctx)
  for (const [tier, matches] of tiers.entries()) {
    const lesson = open.filter(matches).sort(compare)[0]
    if (lesson) return { lesson, tier }
  }
  return null
}

/** The course's parallel topics that still have work, strongest pick first; at most two. */
function leadingPicks(ctx: RecContext, candidates: Candidates): RecLesson[] {
  const tracks = [...lessonsByTrack(ctx).keys()]
  const parallel = tracks.filter((t) => ctx.input.parallelTopics.includes(t))
  // A course whose lessons aren't mapped to its parallel topics yet uses what it has.
  const ranked = (parallel.length > 0 ? parallel : tracks)
    .map((track) => bestInTrack(ctx, candidates, track))
    .filter((pick): pick is Ranked => pick !== null)
  const compare = compareLessons(ctx)
  return ranked
    .sort((a, b) => a.tier - b.tier || compare(a.lesson, b.lesson))
    .slice(0, LEADING_TRACKS)
    .map((pick) => pick.lesson)
}

const byRecentActivity = (ctx: RecContext) => (a: RecLesson, b: RecLesson) =>
  openedAt(ctx, a) === openedAt(ctx, b)
    ? compareLessons(ctx)(a, b)
    : openedAt(ctx, a) < openedAt(ctx, b)
      ? 1
      : -1

/** Practice tied to the picks so far or to recent activity; else the nearest practice by date. */
function practicePick(
  ctx: RecContext,
  candidates: Candidates,
  pool: RecLesson[],
  picked: RecLesson[],
): RecLesson | undefined {
  const notPicked = (l: RecLesson) => !picked.some((p) => p.id === l.id)
  const open = ctx.lessons.filter((l) => l.type === 'practice' && !isDone(ctx, l) && notPicked(l))
  const tied = (l: RecLesson) =>
    picked.some(
      (p) =>
        isRelatedPractice(p, l) ||
        (p.type === 'practice' && p.subtopic !== null && p.subtopic === l.subtopic),
    ) ||
    (candidates.get(l.id)?.has('practice') ?? false)
  const compare = compareLessons(ctx)
  return (
    open.filter(tied).sort(compare)[0] ??
    pool.find((l) => l.type === 'practice' && notPicked(l)) ??
    [...open].sort(compare)[0]
  )
}

/** The exam's topic when the exam is close; else the latest unfinished work. */
function fourthPick(
  ctx: RecContext,
  candidates: Candidates,
  pool: RecLesson[],
  picked: RecLesson[],
): RecLesson | undefined {
  const has = (l: RecLesson, reason: RecommendationReason) =>
    (candidates.get(l.id)?.has(reason) ?? false) && !picked.some((p) => p.id === l.id)
  const { exam } = ctx.input
  if (exam && exam.daysUntil <= ctx.params.examUrgentDays) {
    const examPick = pool.find((l) => has(l, 'exam'))
    if (examPick) return examPick
  }
  return (
    pool.filter((l) => has(l, 'continue')).sort(byRecentActivity(ctx))[0] ??
    pool.find((l) => has(l, 'activity'))
  )
}

/**
 * Unfinished lessons outside the pool, for when it runs short: missing
 * practice for finished learning first, then by date.
 */
function expansion(ctx: RecContext, candidates: Candidates): RecLesson[] {
  const missingPractice = (l: RecLesson) =>
    ctx.lessons.some(
      (learning) =>
        learning.type === 'learning' && isDone(ctx, learning) && isRelatedPractice(learning, l),
    )
  const compare = compareLessons(ctx)
  return ctx.lessons
    .filter((l) => !isDone(ctx, l) && !candidates.has(l.id))
    .sort((a, b) => Number(missingPractice(b)) - Number(missingPractice(a)) || compare(a, b))
}

function reasonsFor(ctx: RecContext, candidates: Candidates, lesson: RecLesson) {
  const pooled = candidates.get(lesson.id)
  if (pooled) return [...pooled]
  return [distance(ctx, lesson) === Infinity ? 'parentTopic' : 'date'] as RecommendationReason[]
}

export function recommendLessons(input: RecInput): RecommendationList {
  const ctx = makeContext(input)
  const candidates = buildCandidates(ctx)
  const compare = compareLessons(ctx)
  const pool = ctx.lessons.filter((l) => candidates.has(l.id)).sort(compare)
  const has = (l: RecLesson, reason: RecommendationReason) =>
    candidates.get(l.id)?.has(reason) ?? false

  const ordered: RecLesson[] = []
  const add = (lesson: RecLesson | undefined) => {
    if (lesson && !ordered.some((l) => l.id === lesson.id)) ordered.push(lesson)
  }

  leadingPicks(ctx, candidates).forEach(add)
  add(practicePick(ctx, candidates, pool, ordered))
  add(fourthPick(ctx, candidates, pool, ordered))
  // Unfinished work and the exam first if not shown yet, then the pool by date.
  pool
    .filter((l) => has(l, 'continue'))
    .sort(byRecentActivity(ctx))
    .forEach(add)
  // A lead place left empty goes to this week's work: only a close exam leads (fourthPick).
  const nonExam = pool.filter((l) => !has(l, 'exam'))
  while (ordered.length < ctx.params.top) {
    const next = nonExam.find((l) => !ordered.includes(l))
    if (!next) break
    add(next)
  }
  if (!ordered.some((l) => has(l, 'exam'))) add(pool.find((l) => has(l, 'exam')))
  pool.forEach(add)
  expansion(ctx, candidates).forEach(add)

  const { top, more } = ctx.params
  const shown = withExamShown(ordered, top + more, (l) => has(l, 'exam'))
  const toRecommendation = (lesson: RecLesson): Recommendation => ({
    id: lesson.id,
    reasons: reasonsFor(ctx, candidates, lesson),
  })
  return {
    top: shown.slice(0, top).map(toRecommendation),
    more: shown.slice(top, top + more).map(toRecommendation),
    rest: shown.slice(top + more).map(toRecommendation),
  }
}

/**
 * At least one of the first `count` is on the exam when there is such a
 * lesson: it takes the last shown place, and the lesson it moves goes first in
 * the rest.
 */
function withExamShown(
  ordered: RecLesson[],
  count: number,
  isExam: (l: RecLesson) => boolean,
): RecLesson[] {
  if (ordered.slice(0, count).some(isExam)) return ordered
  const examIndex = ordered.findIndex(isExam)
  if (examIndex < 0) return ordered
  const exam = ordered[examIndex]
  const others = ordered.filter((_, i) => i !== examIndex)
  return [...others.slice(0, count - 1), exam, ...others.slice(count - 1)]
}
