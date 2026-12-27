/**
 * The class-mode lesson list and the lesson it marks as the student's
 * current one.
 *
 * The list is every lesson the student can open, chapter by chapter in
 * course order. Within a chapter, learning comes before practice and exams,
 * each in lesson order — the order the search nodes already hold.
 *
 * @fileType utility
 * @domain frontend
 */

import type { Chapter } from '@/infra/types/content'

import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { isOpenable, type ProgressMap, percentOf } from './courseHubTypes'
import { pickContinueLesson } from './pickContinueLesson'

export function orderClassLessons(
  chapters: Chapter[],
  nodes: LessonSearchNode[],
  now = new Date(),
): LessonSearchNode[] {
  const openable = nodes.filter((node) => isOpenable(node, now))
  return [...chapters]
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity))
    .flatMap((chapter) => openable.filter((node) => node.chapterSlug === chapter.slug))
}

/**
 * "השיעור הנוכחי שלך": the lesson the student would continue (see
 * pickContinueLesson), else the first one in the list not finished yet.
 * Null once every lesson is done.
 */
export function pickClassLesson(
  lessons: LessonSearchNode[],
  progress: ProgressMap,
): LessonSearchNode | null {
  return (
    pickContinueLesson(lessons, progress) ??
    lessons.find((node) => percentOf(progress, node) < 100) ??
    null
  )
}
