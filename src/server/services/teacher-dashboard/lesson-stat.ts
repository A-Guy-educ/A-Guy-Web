/**
 * A student's score and independence in one lesson, worked out the way the
 * teacher dashboard does it (A-Guy-Teacher `src/lib/class-metrics.ts`), so a
 * student's own progress page and their teacher show the same numbers. Keep
 * the two in step when either changes.
 *
 * @fileType utility
 * @domain teacher-dashboard
 * @ai-summary Lesson score (each solved question 100 minus help penalties, averaged over all) and independence (sections solved alone / all) from StudentLessonProgress
 */

import type { QuestionProgress, StudentLessonProgress } from './class-progress-shape'

/** Points a solved question loses for each mistake, hint and explanation. */
const PENALTY = { mistake: 15, hint: 25, explanation: 25 } as const

function questionScore(question: QuestionProgress): number {
  if (question.status !== 'solved') return 0
  return Math.max(
    0,
    100 -
      question.mistakes * PENALTY.mistake -
      question.hints * PENALTY.hint -
      question.explanations * PENALTY.explanation,
  )
}

/**
 * 0–100 over every question of the lesson — one not answered yet scores 0, so
 * the score builds up as the student works through it. Null before any answer.
 */
export function lessonScore(lesson: StudentLessonProgress): number | null {
  if (!lesson.questions.some((q) => q.status !== 'unseen')) return null
  const total = lesson.questions.reduce((sum, q) => sum + questionScore(q), 0)
  return Math.round(total / lesson.questions.length)
}

/**
 * 0–100: sections solved alone out of all of them, skipped ones included, like
 * the end-of-lesson summary. Null for a lesson with nothing to answer.
 */
export function lessonIndependence(lesson: StudentLessonProgress): number | null {
  if (lesson.sections.length === 0) return null
  const alone = lesson.sections.filter((s) => s.outcome === 'alone').length
  return Math.round((alone / lesson.sections.length) * 100)
}
