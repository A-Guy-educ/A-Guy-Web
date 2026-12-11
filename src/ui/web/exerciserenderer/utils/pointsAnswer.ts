/**
 * Marked-points answers: reading the saved points, grading them in the
 * browser, and a one-line summary for the AI chat.
 */
import {
  checkMarks,
  formatPoint,
  markLabel,
  type PlanePoint,
} from '@/infra/math/points/points_marking'
import type { CheckResult, MarkPointsBlock, UserAnswer } from '../types'

const isPlanePoint = (value: unknown): value is PlanePoint =>
  typeof value === 'object' &&
  value !== null &&
  Number.isFinite((value as PlanePoint).x) &&
  Number.isFinite((value as PlanePoint).y)

/**
 * The student's point in each slot of a marking question. Answers come back
 * from browser storage unvalidated, so anything unreadable is left unmarked,
 * and an answer of another type (saved before the block had points) is empty.
 */
export function readMarkedPoints(answer: UserAnswer, count: number): Array<PlanePoint | null> {
  const saved = answer.type === 'points' && Array.isArray(answer.points) ? answer.points : []
  return Array.from({ length: count }, (_, i) => {
    const point = saved[i]
    return isPlanePoint(point) ? { x: point.x, y: point.y } : null
  })
}

export const hasMarkedPoint = (question: MarkPointsBlock, answer: UserAnswer): boolean =>
  readMarkedPoints(answer, question.answer.points.length).some(Boolean)

/** Right when every point is in place; otherwise how many are, like matching. */
export function checkMarkedPoints(
  question: MarkPointsBlock,
  answer: UserAnswer,
  selectAnAnswer: string,
): CheckResult {
  const targets = question.answer.points
  const marked = readMarkedPoints(answer, targets.length)
  if (marked.every((point) => !point)) return { isCorrect: false, message: selectAnAnswer }
  const { right } = checkMarks(targets, marked)
  return right === targets.length
    ? { isCorrect: true }
    : { isCorrect: false, message: `${right}/${targets.length}` }
}

/** `A(2, 3), B(?)`: the student's points for the tutor. */
export function formatMarkedPoints(question: MarkPointsBlock, answer: UserAnswer): string {
  const targets = question.answer.points
  return readMarkedPoints(answer, targets.length)
    .map((point, i) => `${markLabel(targets[i], i)}${point ? formatPoint(point) : '(?)'}`)
    .join(', ')
}
