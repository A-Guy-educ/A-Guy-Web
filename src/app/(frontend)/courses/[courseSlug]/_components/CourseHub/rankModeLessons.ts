/**
 * "מומלץ לך עכשיו" under a learn / practice / exam button: that kind's
 * lessons, best first. The main lesson leads, then lessons already begun,
 * then the chapters at and after the one the student is on; finished lessons
 * sink to the end.
 *
 * @fileType utility
 * @domain frontend
 */
import type { LessonType } from '@/server/constants/lesson-types'

import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { type ProgressMap, isOpenable, percentOf } from './courseHubTypes'

export const MODE_COUNT = 8

interface RankInput {
  nodes: LessonSearchNode[]
  progress: ProgressMap
  type: LessonType
  /** The main lesson; its chapter is where the student is. */
  anchor: LessonSearchNode | null
}

export function rankModeLessons({ nodes, progress, type, anchor }: RankInput): LessonSearchNode[] {
  const chapters = [...new Set(nodes.map((n) => n.chapterSlug))]
  const here = anchor ? chapters.indexOf(anchor.chapterSlug) : -1

  const score = (node: LessonSearchNode, index: number) => {
    const percent = percentOf(progress, node)
    const offset = here < 0 ? 0 : chapters.indexOf(node.chapterSlug) - here
    // Chapters already behind the student count for less than those ahead.
    const distance = offset >= 0 ? offset : -offset * 2
    return (
      (node.lesson.id === anchor?.lesson.id ? -10_000 : 0) +
      (percent > 0 && percent < 100 ? -1_000 : 0) +
      (percent >= 100 ? 5_000 : 0) +
      distance * 10 +
      index / 1_000
    )
  }

  return nodes
    .filter((n) => n.lessonType === type && isOpenable(n))
    .map((node, index) => ({ node, score: score(node, index) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, MODE_COUNT)
    .map((entry) => entry.node)
}
