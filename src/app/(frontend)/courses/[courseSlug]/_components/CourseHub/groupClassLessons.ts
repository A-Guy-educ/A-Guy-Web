/**
 * The class-mode lesson list: every lesson the student can open, chapter by
 * chapter in course order. Within a chapter, learning comes before practice
 * and exams, each in lesson order — the order the search nodes already hold.
 *
 * @fileType utility
 * @domain frontend
 */

import type { Chapter } from '@/infra/types/content'

import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { isOpenable } from './courseHubTypes'

export interface ClassLessonGroup {
  chapterSlug: string
  title: string
  nodes: LessonSearchNode[]
}

export function groupClassLessons(
  chapters: Chapter[],
  nodes: LessonSearchNode[],
  now = new Date(),
): ClassLessonGroup[] {
  const openable = nodes.filter((node) => isOpenable(node, now))
  return [...chapters]
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity))
    .map((chapter) => ({
      chapterSlug: chapter.slug ?? '',
      title: chapter.title ?? '',
      nodes: openable.filter((node) => node.chapterSlug === chapter.slug),
    }))
    .filter((group) => group.nodes.length > 0)
}
