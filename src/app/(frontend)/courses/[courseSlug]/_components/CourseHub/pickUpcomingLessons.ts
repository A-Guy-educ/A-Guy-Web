/**
 * "השיעורים הבאים": one list of what comes after the main lesson, all kinds
 * mixed in the order to take them. Learning lessons keep the course's pace;
 * practice from the same chapters follows them; exam lessons join, sooner
 * when the student has an exam coming up. Finished and "coming soon"
 * lessons are left out.
 *
 * @fileType utility
 * @domain frontend
 */
import type { LessonType } from '@/server/constants/lesson-types'

import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { type ProgressMap, isOpenable, percentOf } from './courseHubTypes'

export const UPCOMING_COUNT = 9

const PATTERN: readonly LessonType[] = [
  'learning',
  'practice',
  'learning',
  'practice',
  'learning',
  'learning',
  'practice',
  'exam',
  'learning',
]
const PATTERN_EXAM_SOON: readonly LessonType[] = [
  'learning',
  'practice',
  'exam',
  'learning',
  'practice',
  'learning',
  'exam',
  'learning',
  'practice',
]

interface UpcomingInput {
  nodes: LessonSearchNode[]
  progress: ProgressMap
  /** The main lesson; the list starts after it (from the course start without one). */
  anchor: LessonSearchNode | null
  examSoon: boolean
}

export function pickUpcomingLessons({
  nodes,
  progress,
  anchor,
  examSoon,
}: UpcomingInput): LessonSearchNode[] {
  const isNext = (n: LessonSearchNode) =>
    isOpenable(n) && percentOf(progress, n) < 100 && n.lesson.id !== anchor?.lesson.id
  const ofType = (type: LessonType) => nodes.filter((n) => n.lessonType === type)

  const learning = ofType('learning')
  const anchorChapter = anchor?.chapterSlug ?? learning[0]?.chapterSlug ?? ''
  const start =
    anchor?.lessonType === 'learning'
      ? learning.findIndex((n) => n.lesson.id === anchor.lesson.id) + 1
      : Math.max(
          0,
          learning.findIndex((n) => n.chapterSlug === anchorChapter),
        )
  const nextLearning = learning.slice(start).filter(isNext)

  const chapters = [...new Set([anchorChapter, ...nextLearning.map((n) => n.chapterSlug)])]
  const chapterRank = (n: LessonSearchNode) => chapters.indexOf(n.chapterSlug)
  const begun = (n: LessonSearchNode) => (percentOf(progress, n) > 0 ? 0 : 1)
  const nextPractice = ofType('practice')
    .filter((n) => isNext(n) && chapterRank(n) >= 0)
    .sort((a, b) => begun(a) - begun(b) || chapterRank(a) - chapterRank(b))

  const queues: Record<LessonType, LessonSearchNode[]> = {
    learning: nextLearning,
    practice: nextPractice,
    exam: ofType('exam').filter(isNext),
  }
  const taken: Record<LessonType, number> = { learning: 0, practice: 0, exam: 0 }
  const take = (type: LessonType): LessonSearchNode[] => {
    const node = queues[type][taken[type]]
    if (!node) return []
    taken[type] += 1
    return [node]
  }

  const patterned = (examSoon ? PATTERN_EXAM_SOON : PATTERN).flatMap(take)
  // Short of a kind: top up from what is left, learning first.
  const topUp = (['learning', 'practice', 'exam'] as const).flatMap((type) =>
    queues[type].slice(taken[type]),
  )
  return [...patterned, ...topUp].slice(0, UPCOMING_COUNT)
}
