/**
 * The course page's main lesson ("השיעור המרכזי") and why it was picked:
 * - continue: the lesson the student is part-way through (see pickContinueLesson)
 * - next: the lesson after the last one they finished
 * - class: the first unfinished learning lesson of the chapter the student
 *   said their class is on, until they open any lesson after saying so
 * - unknown: no progress and no chapter, so the card asks what the class is on
 *
 * @fileType utility
 * @domain frontend
 */
import type { ClassChapterChoice } from '@/client/state/localStorage/classChapter'

import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { type ProgressMap, isOpenable, percentOf } from './courseHubTypes'
import { pickContinueLesson } from './pickContinueLesson'

export type MainLessonState = 'continue' | 'next' | 'class' | 'unknown'

export interface MainLesson {
  state: MainLessonState
  node: LessonSearchNode | null
}

export function pickMainLesson(
  nodes: LessonSearchNode[],
  progress: ProgressMap,
  classChapter: ClassChapterChoice | null,
): MainLesson {
  const classNode = classChapter
    ? firstClassLesson(nodes, progress, classChapter.chapterSlug)
    : null
  if (classNode && classChapter && latestOpenedAt(progress) < classChapter.setAt) {
    return { state: 'class', node: classNode }
  }

  const continueNode = pickContinueLesson(nodes, progress)
  if (!continueNode) return { state: 'unknown', node: null }
  const started =
    percentOf(progress, continueNode) > 0 || Boolean(progress[continueNode.lesson.id]?.lastOpenedAt)
  return { state: started ? 'continue' : 'next', node: continueNode }
}

function firstClassLesson(
  nodes: LessonSearchNode[],
  progress: ProgressMap,
  chapterSlug: string,
): LessonSearchNode | null {
  const inChapter = nodes.filter(
    (n) => n.lessonType === 'learning' && n.chapterSlug === chapterSlug && isOpenable(n),
  )
  return inChapter.find((n) => percentOf(progress, n) < 100) ?? inChapter[0] ?? null
}

/** ISO time of the last lesson the student opened ('' for none). */
function latestOpenedAt(progress: ProgressMap): string {
  return Object.values(progress).reduce(
    (latest, entry) =>
      entry.lastOpenedAt && entry.lastOpenedAt > latest ? entry.lastOpenedAt : latest,
    '',
  )
}
