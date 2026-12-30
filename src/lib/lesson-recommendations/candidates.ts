/**
 * The candidate pool (spec section 5): the lessons around today in each parent
 * topic, what the student is part-way through or just studied, and what an
 * upcoming exam covers — each with the reasons it is in the pool. Finished
 * lessons are left out: they stay in every course view, not in suggestions.
 *
 * @fileType utility
 * @domain lessons
 * @ai-summary Builds the recommender's candidate pool (date window per parent topic, activity, exam) with match reasons
 */

import {
  type RecContext,
  coversExamTopic,
  isDone,
  isRelatedPractice,
  isStarted,
  openedAt,
  trackOf,
} from './lessonFacts'
import type { RecLesson, RecommendationReason } from './types'

/** How many recently opened lessons count as "what the student just studied". */
const RECENT_LESSONS = 3

export type Candidates = Map<string, Set<RecommendationReason>>

/**
 * Per parent topic: every lesson planned for this week, the `windowBefore`
 * before it and the `windowAfter` after it. With nothing planned this week,
 * that is simply the nearest ones on each side.
 */
export function dateWindow(ctx: RecContext, lessons: readonly RecLesson[]): RecLesson[] {
  const now = ctx.input.week
  const dated = lessons
    .filter((l) => l.week !== null)
    .sort((a, b) => (a.week ?? 0) - (b.week ?? 0) || a.order - b.order)
  const before = dated.filter((l) => (l.week ?? 0) < now)
  const after = dated.filter((l) => (l.week ?? 0) > now)
  return [
    ...before.slice(Math.max(0, before.length - ctx.params.windowBefore)),
    ...dated.filter((l) => l.week === now),
    ...after.slice(0, ctx.params.windowAfter),
  ]
}

/** The parent topics present, each with its lessons. */
export function lessonsByTrack(ctx: RecContext): Map<string, RecLesson[]> {
  const tracks = new Map<string, RecLesson[]>()
  for (const lesson of ctx.lessons) {
    tracks.set(trackOf(lesson), [...(tracks.get(trackOf(lesson)) ?? []), lesson])
  }
  return tracks
}

/** The lessons the student opened last, most recent first. */
export function recentLessons(ctx: RecContext): RecLesson[] {
  return ctx.lessons
    .filter((l) => openedAt(ctx, l) !== '')
    .sort((a, b) => (openedAt(ctx, a) < openedAt(ctx, b) ? 1 : -1))
    .slice(0, RECENT_LESSONS)
}

/** What an exam brings in: lessons on its topics, or its exam lessons when the topics are unknown. */
export function examLessons(ctx: RecContext): RecLesson[] {
  const { exam } = ctx.input
  if (!exam) return []
  return ctx.lessons.filter((l) =>
    exam.topics.length > 0 ? coversExamTopic(l, exam.topics) : l.type === 'exam',
  )
}

export function buildCandidates(ctx: RecContext): Candidates {
  const candidates: Candidates = new Map()
  const add = (lesson: RecLesson | undefined, ...reasons: RecommendationReason[]) => {
    if (!lesson || isDone(ctx, lesson)) return
    const set = candidates.get(lesson.id) ?? new Set<RecommendationReason>()
    reasons.forEach((reason) => set.add(reason))
    candidates.set(lesson.id, set)
  }

  // א. The date window, per parent topic.
  for (const lessons of lessonsByTrack(ctx).values()) {
    dateWindow(ctx, lessons).forEach((l) => add(l, 'date', 'parentTopic'))
  }

  // ב. Activity: lessons part-way through, and what follows the lessons just studied.
  ctx.lessons.filter((l) => isStarted(ctx, l)).forEach((l) => add(l, 'continue', 'activity'))
  for (const recent of recentLessons(ctx)) {
    if (recent.type === 'learning' && isDone(ctx, recent)) {
      ctx.lessons
        .filter((l) => isRelatedPractice(recent, l))
        .forEach((l) => add(l, 'practice', 'activity'))
    }
    // ctx.lessons is in course order, so the first match is the next one.
    const nextInTopic = ctx.lessons.find(
      (l) => l.topic === recent.topic && l.order > recent.order && !isDone(ctx, l),
    )
    add(nextInTopic, 'activity')
  }

  // ג. An upcoming exam.
  examLessons(ctx).forEach((l) => add(l, 'exam'))

  return candidates
}
