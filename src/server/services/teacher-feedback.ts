/**
 * The teacher's line about the student's last lesson on the course page
 * (rules in `@/lib/teacher-feedback/feedbackSentences`). The last lesson is the
 * one the student last answered a question in — opening a page isn't trying.
 * Its state and score come from the teacher dashboard's data, so the line
 * agrees with what the teacher sees. The sentence picked for an attempt is
 * stored per student and course, so a refresh, or another computer, shows the
 * same one.
 *
 * @fileType service
 * @domain lessons
 * @pattern service
 * @ai-summary Picks (and persists) the course page's feedback sentence from the student's last answered lesson: continue / high / mid / low / neutral
 */

import { getContentDb, relationId } from '@/infra/db/content-db'
import { learningStateId, type StoredLearningStateRef } from '@/infra/learning-state/refs'
import {
  type TeacherFeedback,
  feedbackAttempt,
  feedbackKind,
  parseStoredFeedback,
  pickFeedbackSentence,
} from '@/lib/teacher-feedback/feedbackSentences'
import { lessonCompletion } from '@/server/services/classroom/student-class-progress-shape'
import {
  findLearningStates,
  findLessonChatPercents,
  saveLearningStates,
} from '@/server/services/learning-state'
import { QUESTION_ATTEMPTS_COLLECTION } from '@/server/services/question-attempts/question-attempt-recorder'
import { buildClassProgress } from '@/server/services/teacher-dashboard/class-progress-shape'
import { lessonScore } from '@/server/services/teacher-dashboard/lesson-stat'
import {
  loadAttempts,
  loadLessonQuestions,
  loadProgressDocs,
} from '@/server/services/teacher-dashboard/teacher-classes'
import { idCandidates } from '@/server/web-api/progress'

const feedbackRef = (courseId: string): StoredLearningStateRef => ({
  kind: 'teacher-feedback',
  key: courseId,
})

/** The lesson of `lessonIds` the student last answered a question in; null for none. */
async function findLastAnsweredLesson(
  userId: string,
  lessonIds: readonly string[],
): Promise<string | null> {
  if (lessonIds.length === 0) return null
  const db = await getContentDb()
  const [latest] = await db
    .collection(QUESTION_ATTEMPTS_COLLECTION)
    .find(
      {
        user: { $in: idCandidates(userId) },
        lesson: { $in: lessonIds.flatMap(idCandidates) },
      },
      { projection: { lesson: 1 } },
    )
    .sort({ updatedAt: -1 })
    .limit(1)
    .toArray()
  return latest ? relationId(latest.lesson) : null
}

/** How the student's last go at the lesson stands: finished or not, and its score. */
async function lessonOutcome(
  userId: string,
  courseId: string,
  lessonId: string,
): Promise<{ completed: boolean; score: number | null } | null> {
  const [{ lessons }, progressDocs, attempts, chatPercents] = await Promise.all([
    loadLessonQuestions(courseId, [lessonId]),
    loadProgressDocs([userId]),
    loadAttempts([userId], [lessonId]),
    findLessonChatPercents(userId, [lessonId]),
  ])
  const progress = buildClassProgress({
    classId: '',
    className: '',
    lessons,
    students: [{ id: userId, name: '' }],
    progressDocs,
    attempts,
  })
  const lesson = progress.lessons[0]
  const studentLesson = progress.students[0]?.lessons[lessonId]
  if (!lesson || !studentLesson) return null
  return {
    completed: lessonCompletion(lesson, studentLesson, chatPercents[lessonId] ?? 0) >= 100,
    score: lessonScore(studentLesson),
  }
}

/**
 * The line for this student in this course, or null when they haven't
 * answered anything in `lessonIds` (the lessons they can see) — a new student
 * gets the plain greeting.
 */
export async function getTeacherFeedback(
  userId: string,
  courseId: string,
  lessonIds: readonly string[],
): Promise<TeacherFeedback | null> {
  const lessonId = await findLastAnsweredLesson(userId, lessonIds)
  if (!lessonId) return null
  const outcome = await lessonOutcome(userId, courseId, lessonId)
  if (!outcome) return null

  const kind = feedbackKind(outcome)
  const ref = feedbackRef(courseId)
  const states = await findLearningStates(userId, [ref])
  const stored = parseStoredFeedback(states[learningStateId(ref)])
  const next = pickFeedbackSentence(kind, feedbackAttempt(lessonId, kind), stored)
  if (next !== stored) {
    await saveLearningStates(userId, [{ ...ref, state: { ...next } }])
  }
  return { kind, sentence: next.sentence, lessonId }
}
