/**
 * Lesson-link helpers shared by the composer's local results and AI card.
 *
 * @fileType utility
 * @domain frontend
 */
import type { LessonType } from '@/server/constants/lesson-types'
import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'

export const BADGE_CLASSES: Record<LessonType, string> = {
  learning: 'bg-activity-learn/10 text-activity-learn border-activity-learn/30',
  practice: 'bg-activity-practice/10 text-activity-practice border-activity-practice/30',
  exam: 'bg-activity-exam/10 text-activity-exam border-activity-exam/30',
}

export function buildLessonHref(node: LessonSearchNode, courseSlug: string): string | null {
  if (!node.chapterSlug) return null
  return `/courses/${courseSlug}/chapters/${node.chapterSlug}/lessons/${node.lesson.slug}`
}
