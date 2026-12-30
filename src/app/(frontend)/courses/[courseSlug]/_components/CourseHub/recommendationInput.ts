/**
 * The course page's lessons and progress as the lesson recommender reads them
 * (`@/lib/lesson-recommendations`). The stored metadata is checked, not
 * trusted: a lesson not mapped yet simply has no parent topic or subtopic.
 *
 * @fileType utility
 * @domain frontend
 */
import { weekOfTiming } from '@/lib/lesson-recommendations/schoolWeek'
import type { SearchableLesson } from '@/lib/lesson-recommendations/searchLessons'
import {
  DEFAULT_PARALLEL_TOPICS,
  type RecExam,
  type RecInput,
  type RecLesson,
} from '@/lib/lesson-recommendations/types'
import { pickRecommendedTiming } from '@/server/constants/recommended-timing'

import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { type ProgressMap, isOpenable } from './courseHubTypes'

const textOf = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null

const textsOf = (value: unknown): string[] =>
  Array.isArray(value) ? value.map(textOf).filter((text): text is string => text !== null) : []

/** `nodes` in course order: their position is the lesson's pedagogical order. */
export function toRecLessons(nodes: readonly LessonSearchNode[]): RecLesson[] {
  return nodes.map((node, order) => {
    const timing = pickRecommendedTiming(node.lesson)
    return {
      id: node.lesson.id,
      type: node.lessonType,
      parentTopic: textOf(node.lesson.parentTopic),
      subtopic: textOf(node.lesson.subtopic),
      relatedSubtopics: textsOf(node.lesson.relatedSubtopics),
      topic: node.chapterSlug,
      week: timing ? weekOfTiming(timing) : null,
      order,
      openable: isOpenable(node),
    }
  })
}

export function toSearchableLessons(nodes: readonly LessonSearchNode[]): SearchableLesson[] {
  return nodes.map((node) => ({
    id: node.lesson.id,
    title: node.lesson.title,
    topicTitle: node.chapterTitle ?? '',
    searchAliases: textsOf(node.lesson.searchAliases),
  }))
}

interface RecInputSource {
  nodes: readonly LessonSearchNode[]
  progress: ProgressMap
  week: number
  parallelTopics?: readonly string[] | null
  exam: RecExam | null
}

export function buildRecInput({
  nodes,
  progress,
  week,
  parallelTopics,
  exam,
}: RecInputSource): RecInput {
  const parallel = textsOf(parallelTopics)
  return {
    lessons: toRecLessons(nodes),
    progress: Object.fromEntries(
      Object.entries(progress).map(([id, p]) => [
        id,
        { percent: p.percent, ...(p.lastOpenedAt ? { lastOpenedAt: p.lastOpenedAt } : {}) },
      ]),
    ),
    week,
    parallelTopics: parallel.length > 0 ? parallel : DEFAULT_PARALLEL_TOPICS,
    exam,
  }
}
