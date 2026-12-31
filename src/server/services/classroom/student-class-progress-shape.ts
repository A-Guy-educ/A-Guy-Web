/**
 * Shapes a school student's class progress into the rows of "הכיתה החדשה" on
 * /stats. Pure, so the ordering and percent rules are testable without a DB.
 *
 * @fileType service
 * @domain classroom
 * @pattern response-shaping
 * @ai-summary Builds the student's own class-lesson rows (completion, independence, score) from the teacher dashboard's class progress
 */

import type { LessonType } from '@/server/constants/lesson-types'

import type {
  ClassProgressResponse,
  StudentLessonProgress,
} from '../teacher-dashboard/class-progress-shape'
import { lessonIndependence, lessonScore } from '../teacher-dashboard/lesson-stat'

export interface StudentClassLesson {
  id: string
  title: string
  type: LessonType
  /** The lesson page; null when its chapter or slug is unknown. */
  href: string | null
  /** 0–100: how much of the lesson the student got through. */
  completion: number
  /** 0–100 (see lessonIndependence); null for a lesson with nothing to answer. */
  independence: number | null
  /** 0–100 (see lessonScore); null before any question is answered. */
  score: number | null
}

export interface StudentClassProgress {
  className: string
  courseSlug: string
  lessons: StudentClassLesson[]
}

type CourseLesson = ClassProgressResponse['lessons'][number]

export interface StudentClassLessonsInput {
  /** The class course's lessons, in course order. */
  lessons: readonly CourseLesson[]
  /** The student's progress by lesson id; a lesson missing here was never started. */
  progress: Readonly<Record<string, StudentLessonProgress>>
  hiddenLessonIds: readonly string[]
  hrefs: ReadonlyMap<string, string>
  /** Chat-view lessons' own percent (learning state), which the course page shows too. */
  chatPercents: Readonly<Record<string, number>>
  /** ISO time the student last opened each lesson. */
  lastOpenedAt: ReadonlyMap<string, string>
}

/**
 * 0–100: the further of exercises answered and the chat view's own percent,
 * as the course page shows it; 100 once the lesson is completed.
 */
export function lessonCompletion(
  lesson: Pick<CourseLesson, 'exerciseCount'>,
  progress: StudentLessonProgress,
  chatPercent: number,
): number {
  if (progress.status === 'completed') return 100
  const exercisePercent =
    lesson.exerciseCount > 0 ? (progress.exercisesDone / lesson.exerciseCount) * 100 : 0
  return Math.min(100, Math.round(Math.max(exercisePercent, chatPercent)))
}

/** The lessons the student started and can still see, the last opened first. */
export function toStudentClassLessons(input: StudentClassLessonsInput): StudentClassLesson[] {
  const hidden = new Set(input.hiddenLessonIds)
  const started = input.lessons.flatMap((lesson, index) => {
    const progress = input.progress[lesson.id]
    if (!progress || hidden.has(lesson.id)) return []
    const row: StudentClassLesson = {
      id: lesson.id,
      title: lesson.title,
      type: lesson.type,
      href: input.hrefs.get(lesson.id) ?? null,
      completion: lessonCompletion(lesson, progress, input.chatPercents[lesson.id] ?? 0),
      independence: lessonIndependence(progress),
      score: lessonScore(progress),
    }
    return [{ row, index, openedAt: input.lastOpenedAt.get(lesson.id) ?? '' }]
  })

  // ISO times compare as plain strings; a lesson never opened ('') goes last.
  const later = (a: string, b: string) => (a > b ? -1 : a < b ? 1 : 0)
  return started
    .sort((a, b) => later(a.openedAt, b.openedAt) || a.index - b.index)
    .map((entry) => entry.row)
}
