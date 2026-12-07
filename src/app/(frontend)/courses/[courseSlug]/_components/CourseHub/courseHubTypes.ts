/**
 * The course page's four actions and the activity each kind of lesson is.
 * An activity is also the CSS class (`kind-<activity>`) that gives a button,
 * icon or lesson title its fixed activity color.
 *
 * @fileType types
 * @domain frontend
 */
import type { LessonType } from '@/server/constants/lesson-types'

import type { LessonProgress } from '../types'
import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'

export type CourseHubAction = 'homework' | 'exams' | 'learn' | 'practice'

/** The demo's order: homework, exam, learning, practice. */
export const COURSE_HUB_ACTIONS: readonly CourseHubAction[] = [
  'homework',
  'exams',
  'learn',
  'practice',
]

/** The actions that open a list of lessons (homework opens the upload screen). */
export type LessonAction = Exclude<CourseHubAction, 'homework'>

export const LESSON_TYPE_BY_ACTION: Record<LessonAction, LessonType> = {
  learn: 'learning',
  practice: 'practice',
  exams: 'exam',
}

export type Activity = 'learn' | 'practice' | 'exam' | 'homework'

export const ACTIVITY_BY_ACTION: Record<CourseHubAction, Activity> = {
  homework: 'homework',
  exams: 'exam',
  learn: 'learn',
  practice: 'practice',
}

export const ACTIVITY_BY_LESSON_TYPE: Record<LessonType, Activity> = {
  learning: 'learn',
  practice: 'practice',
  exam: 'exam',
}

export type ProgressMap = Record<string, LessonProgress>

export const percentOf = (progress: ProgressMap, node: LessonSearchNode): number =>
  progress[node.lesson.id]?.percent ?? 0

/** A lesson the student can open: it has a chapter and isn't "coming soon". */
export function isOpenable(node: LessonSearchNode, now = new Date()): boolean {
  if (!node.chapterSlug) return false
  const { contentStatus, contentStatusExpiresAt } = node.lesson
  if (contentStatus !== 'soon') return true
  // An expired "soon" window is open again, as on the lesson list.
  const expiry = contentStatusExpiresAt ? new Date(contentStatusExpiresAt) : null
  return Boolean(expiry && !Number.isNaN(expiry.getTime()) && expiry < now)
}
