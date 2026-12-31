/**
 * Shared facts about a lesson for the recommender: done / started, distance
 * from today in the plan, the learning ↔ practice link, and the spec's stable
 * tie-break (date proximity, recent activity, course order, id).
 *
 * @fileType utility
 * @domain lessons
 * @ai-summary Lesson state, date distance, related-practice and the deterministic ordering the recommender ranks by
 */

import { DEFAULT_REC_PARAMS, type RecInput, type RecLesson, type RecParams } from './types'

export interface RecContext {
  input: RecInput
  params: RecParams
  /** Lessons the student can open, in course order. */
  lessons: readonly RecLesson[]
}

export function makeContext(input: RecInput): RecContext {
  return {
    input,
    params: { ...DEFAULT_REC_PARAMS, ...input.params },
    lessons: [...input.lessons].filter((l) => l.openable).sort((a, b) => a.order - b.order),
  }
}

const percentOf = (ctx: RecContext, lesson: RecLesson) =>
  ctx.input.progress[lesson.id]?.percent ?? 0

export const openedAt = (ctx: RecContext, lesson: RecLesson): string =>
  ctx.input.progress[lesson.id]?.lastOpenedAt ?? ''

export const isDone = (ctx: RecContext, lesson: RecLesson): boolean => percentOf(ctx, lesson) >= 100

/** Begun and not finished: opened, or part answered. */
export const isStarted = (ctx: RecContext, lesson: RecLesson): boolean =>
  !isDone(ctx, lesson) && (percentOf(ctx, lesson) > 0 || openedAt(ctx, lesson) !== '')

/** Weeks between the lesson's plan slot and today; Infinity for a lesson with none. */
export const distance = (ctx: RecContext, lesson: RecLesson): number =>
  lesson.week === null ? Infinity : Math.abs(lesson.week - ctx.input.week)

/** The parent topic a lesson moves forward in; '' for a lesson not mapped yet. */
export const trackOf = (lesson: RecLesson): string => lesson.parentTopic ?? ''

/** Ascending; also orders Infinity and strings without NaN. */
const ascending = <T extends number | string>(a: T, b: T) => (a === b ? 0 : a < b ? -1 : 1)

/** The spec's tie-break: closest to today, then latest opened, course order, id. */
export function compareLessons(ctx: RecContext): (a: RecLesson, b: RecLesson) => number {
  return (a, b) =>
    ascending(distance(ctx, a), distance(ctx, b)) ||
    ascending(openedAt(ctx, b), openedAt(ctx, a)) ||
    ascending(a.order, b.order) ||
    ascending(a.id, b.id)
}

/**
 * A practice lesson for what `learning` taught: the same subtopic, or one the
 * two name as related. A lesson not mapped yet falls back to its chapter.
 */
export function isRelatedPractice(learning: RecLesson, practice: RecLesson): boolean {
  if (practice.type !== 'practice' || practice.id === learning.id) return false
  if (!learning.subtopic) return practice.topic === learning.topic
  return (
    practice.subtopic === learning.subtopic ||
    practice.relatedSubtopics.includes(learning.subtopic) ||
    (practice.subtopic !== null && learning.relatedSubtopics.includes(practice.subtopic))
  )
}

/** Whether the lesson belongs to what the exam covers (a chapter id or a subtopic). */
export function coversExamTopic(lesson: RecLesson, topics: readonly string[]): boolean {
  return (
    topics.includes(lesson.topic) ||
    (lesson.subtopic !== null && topics.includes(lesson.subtopic)) ||
    lesson.relatedSubtopics.some((subtopic) => topics.includes(subtopic))
  )
}
