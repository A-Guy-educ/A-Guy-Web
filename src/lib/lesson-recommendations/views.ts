/**
 * The course page's other two lesson views (spec section 2): "לפי תאריך" —
 * the lessons planned closest to today — and "לפי נושא" — one parent topic's
 * lessons along the year. Both return the whole ordered list; the
 * page shows it eight at a time.
 *
 * @fileType utility
 * @domain lessons
 * @ai-summary By-date and by-parent-topic lesson orderings for the course page views
 */

import { compareLessons, makeContext, trackOf } from './lessonFacts'
import type { RecInput, RecLesson } from './types'

/** Planned lessons, closest to today first; lessons with no plan slot aren't listed. */
export function lessonsByDate(input: RecInput): RecLesson[] {
  const ctx = makeContext(input)
  return ctx.lessons.filter((l) => l.week !== null).sort(compareLessons(ctx))
}

/**
 * One parent topic's lessons along the year, as the demo lists them: by plan
 * slot, then course order, the ones with no slot last.
 */
export function lessonsByTopic(input: RecInput, parentTopic: string): RecLesson[] {
  return alongTheYear(input, (l) => trackOf(l) === parentTopic)
}

/** One chapter's lessons the same way, for a course not mapped to parent topics yet. */
export function lessonsByChapter(input: RecInput, chapter: string): RecLesson[] {
  return alongTheYear(input, (l) => l.topic === chapter)
}

function alongTheYear(input: RecInput, keep: (l: RecLesson) => boolean): RecLesson[] {
  const slot = (l: RecLesson) => l.week ?? Infinity
  return makeContext(input)
    .lessons.filter(keep)
    .sort((a, b) => (slot(a) === slot(b) ? a.order - b.order : slot(a) < slot(b) ? -1 : 1))
}

/** The mapped parent topics of the course, in the order they first appear. */
export function parentTopicsOf(input: RecInput): string[] {
  const topics = makeContext(input)
    .lessons.map(trackOf)
    .filter((t) => t !== '')
  return [...new Set(topics)]
}
