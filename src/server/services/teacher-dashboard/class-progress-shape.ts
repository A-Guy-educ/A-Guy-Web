/**
 * Shapes already-loaded class data into the teacher dashboard progress
 * response. Pure, so the status/omission rules are testable without a DB.
 *
 * @fileType service
 * @domain teacher-dashboard
 * @pattern response-shaping
 * @ai-summary Builds the /api/teacher/classes/:id/progress payload from lessons, progress docs and attempts
 */

import {
  classifySectionOutcome,
  type AnswerBlockFacts,
  type SectionOutcome,
} from '@/lib/exercises/sectionOutcome'
import { DEFAULT_LESSON_TYPE, type LessonType } from '@/server/constants/lesson-types'
import type { ProgressRecord } from '@/server/web-api/progress'

import type { CourseChapter } from './course-lesson-order'

/** Heartbeat writes per-lesson time into this gradeLevel bucket only. */
export const TIME_BUCKET_GRADE_LEVEL = 'default'

export type LessonStatus = 'not_started' | 'in_progress' | 'completed'
export type QuestionStatus = 'unseen' | 'solved' | 'unsolved'

export interface LessonQuestions {
  id: string
  title: string
  chapterId?: string | null
  /** Effective type (see getEffectiveLessonType); learning when omitted. */
  type?: LessonType
  /** Question blocks in render order. */
  questions: Array<{ exerciseId: string; blockId: string }>
  /** Sections the student summary counts, in lesson order. */
  sections?: LessonSectionInput[]
}

export interface LessonSectionInput {
  id: string
  exerciseId: string
  /** Answer-required block ids; empty for a display-only section. */
  blockIds: string[]
}

export interface ProgressDocInput {
  user: string
  gradeLevel?: string
  progressRecords?: ProgressRecord[]
}

export interface AttemptInput {
  user: string
  lesson: string
  exercise: string
  block: string
  solved?: boolean
  wrongCount?: number
  hintCount?: number
  explanationCount?: number
  selfChecked?: boolean
}

export interface QuestionProgress {
  id: string
  status: QuestionStatus
  mistakes: number
  hints: number
  explanations: number
}

export interface StudentLessonProgress {
  status: LessonStatus
  minutes: number
  /** Exercises of the lesson's `exerciseCount` with no answer section left skipped. */
  exercisesDone: number
  questions: QuestionProgress[]
  sections: Array<{ id: string; outcome: SectionOutcome }>
}

export interface ClassProgressResponse {
  class: { id: string; name: string }
  /** In course-page order. */
  lessons: Array<{
    id: string
    title: string
    questionCount: number
    /** Exercises with at least one section the student has to answer. */
    exerciseCount: number
    /** Id in `chapters`; null when the lesson's chapter isn't known. */
    chapterId: string | null
    /** The course page tab the lesson sits under; each tab numbers its lessons from 1. */
    type: LessonType
  }>
  /** Chapters holding `lessons`, in course order. */
  chapters: CourseChapter[]
  students: Array<{ id: string; name: string; lessons: Record<string, StudentLessonProgress> }>
  /** Lessons of `lessons` the class's teachers hid from its students. */
  hiddenLessonIds: string[]
}

const STATUS_RANK: Record<LessonStatus, number> = { not_started: 0, in_progress: 1, completed: 2 }

function asLessonStatus(value: unknown): LessonStatus | null {
  return value === 'not_started' || value === 'in_progress' || value === 'completed' ? value : null
}

function maxStatus(a: LessonStatus | null, b: LessonStatus | null): LessonStatus | null {
  if (!a) return b
  if (!b) return a
  return STATUS_RANK[b] > STATUS_RANK[a] ? b : a
}

/** Response question id; block ids alone can repeat across duplicated exercises. */
export function questionKey(exerciseId: string, blockId: string): string {
  return `${exerciseId}:${blockId}`
}

function questionProgress(id: string, attempt: AttemptInput | undefined): QuestionProgress {
  const mistakes = attempt?.wrongCount ?? 0
  const status: QuestionStatus = attempt?.solved ? 'solved' : mistakes > 0 ? 'unsolved' : 'unseen'
  return {
    id,
    status,
    mistakes,
    hints: attempt?.hintCount ?? 0,
    explanations: attempt?.explanationCount ?? 0,
  }
}

/**
 * Same facts the student summary reads from localStorage. A doc that only
 * holds hint / explanation clicks wasn't answered — that's "unseen" above too.
 */
function attemptFacts(attempt: AttemptInput | undefined): AnswerBlockFacts {
  const wrongCount = attempt?.wrongCount ?? 0
  const selfChecked = attempt?.selfChecked === true
  return {
    answered: Boolean(attempt?.solved) || wrongCount > 0 || selfChecked,
    finalCorrect: Boolean(attempt?.solved),
    hadWrongAttempt: wrongCount > 0,
    hintUsed: (attempt?.hintCount ?? 0) > 0,
    explanationUsed: (attempt?.explanationCount ?? 0) > 0,
    selfChecked,
  }
}

interface LessonRecordSummary {
  status: LessonStatus | null
  seconds: number
}

/** Merge a student's lesson records across gradeLevel buckets. */
function summarizeRecords(docs: ProgressDocInput[]): Map<string, LessonRecordSummary> {
  const byLesson = new Map<string, LessonRecordSummary>()
  for (const doc of docs) {
    const isTimeBucket = doc.gradeLevel === TIME_BUCKET_GRADE_LEVEL
    for (const record of doc.progressRecords ?? []) {
      if (record.recordType !== 'lesson' || !record.recordId) continue
      const prev = byLesson.get(record.recordId) ?? { status: null, seconds: 0 }
      byLesson.set(record.recordId, {
        status: maxStatus(prev.status, asLessonStatus(record.status)),
        seconds: prev.seconds + (isTimeBucket ? Number(record.timeSpentSeconds) || 0 : 0),
      })
    }
  }
  return byLesson
}

/** Exercises with a section the student has to answer; display-only ones can't be done. */
function countExercises(sections: LessonSectionInput[]): number {
  return new Set(sections.filter((s) => s.blockIds.length > 0).map((s) => s.exerciseId)).size
}

/**
 * Exercises the student got through: each section they have to answer holds an
 * answer, right or wrong. One section left skipped keeps its exercise open.
 */
function countDoneExercises(sections: LessonSectionInput[], outcomes: SectionOutcome[]): number {
  const answerable = new Set<string>()
  const open = new Set<string>()
  sections.forEach((section, i) => {
    if (section.blockIds.length === 0) return
    answerable.add(section.exerciseId)
    if (outcomes[i] === 'skipped') open.add(section.exerciseId)
  })
  return answerable.size - open.size
}

export function buildClassProgress(input: {
  classId: string
  className: string
  lessons: LessonQuestions[]
  chapters?: CourseChapter[]
  students: Array<{ id: string; name: string }>
  progressDocs: ProgressDocInput[]
  attempts: AttemptInput[]
  hiddenLessonIds?: readonly string[]
}): ClassProgressResponse {
  const attemptsByKey = new Map(
    input.attempts.map((a) => [`${a.user}|${questionKey(a.exercise, a.block)}`, a]),
  )
  const lessonsWithAttempts = new Set(input.attempts.map((a) => `${a.user}|${a.lesson}`))
  const exerciseCounts = new Map(input.lessons.map((l) => [l.id, countExercises(l.sections ?? [])]))

  const students = input.students.map((student) => {
    const records = summarizeRecords(input.progressDocs.filter((d) => d.user === student.id))
    const lessons: Record<string, StudentLessonProgress> = {}

    for (const lesson of input.lessons) {
      const record = records.get(lesson.id)
      const attempted = lessonsWithAttempts.has(`${student.id}|${lesson.id}`)
      if (!record && !attempted) continue // never started → omitted

      const sectionInputs = lesson.sections ?? []
      const outcomes = sectionInputs.map((section) =>
        classifySectionOutcome(
          section.blockIds.map((blockId) =>
            attemptFacts(
              attemptsByKey.get(`${student.id}|${questionKey(section.exerciseId, blockId)}`),
            ),
          ),
        ),
      )
      const exercisesDone = countDoneExercises(sectionInputs, outcomes)
      const exerciseCount = exerciseCounts.get(lesson.id) ?? 0
      // The chat view never writes a completed lesson record, so a lesson whose
      // every exercise is answered counts as completed on its own.
      const allDone = exerciseCount > 0 && exercisesDone === exerciseCount
      const status = maxStatus(
        maxStatus(record?.status ?? null, attempted ? 'in_progress' : null),
        allDone ? 'completed' : null,
      )
      lessons[lesson.id] = {
        status: status ?? 'in_progress',
        minutes: Math.round((record?.seconds ?? 0) / 6) / 10,
        exercisesDone,
        questions: lesson.questions.map(({ exerciseId, blockId }) => {
          const key = questionKey(exerciseId, blockId)
          return questionProgress(key, attemptsByKey.get(`${student.id}|${key}`))
        }),
        sections: sectionInputs.map((section, i) => ({ id: section.id, outcome: outcomes[i] })),
      }
    }
    return { id: student.id, name: student.name, lessons }
  })

  return {
    class: { id: input.classId, name: input.className },
    lessons: input.lessons.map((l) => ({
      id: l.id,
      title: l.title,
      questionCount: l.questions.length,
      exerciseCount: exerciseCounts.get(l.id) ?? 0,
      chapterId: l.chapterId ?? null,
      type: l.type ?? DEFAULT_LESSON_TYPE,
    })),
    chapters: input.chapters ?? [],
    students,
    // Ids of lessons since removed from the course would only confuse the counter.
    hiddenLessonIds: (input.hiddenLessonIds ?? []).filter((id) =>
      input.lessons.some((lesson) => lesson.id === id),
    ),
  }
}
