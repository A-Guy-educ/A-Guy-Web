/**
 * Number line answers: reading what the student typed and placed, grading it
 * in the browser, and a one-line summary for the AI chat.
 */
import {
  blankTicks,
  checkBox,
  checkMark,
  lineTicks,
  markTargets,
} from '@/infra/math/numberline/numberline'
import type { CheckResult, NumberLineBlock, UserAnswer } from '../types'

/**
 * What is in each box and where each number was placed. Answers come back
 * from browser storage unvalidated, so anything unreadable is left empty, and
 * an answer of another type is empty.
 */
export function readNumberLineAnswer(
  answer: UserAnswer,
  boxes: number,
  marks: number,
): { values: string[]; marks: Array<number | null> } {
  const saved = answer.type === 'numberLine' ? answer : null
  const values = Array.isArray(saved?.values) ? saved.values : []
  const placed = Array.isArray(saved?.marks) ? saved.marks : []
  return {
    values: Array.from({ length: boxes }, (_, i) =>
      typeof values[i] === 'string' ? values[i] : '',
    ),
    marks: Array.from({ length: marks }, (_, i) => {
      const value = placed[i]
      return typeof value === 'number' && Number.isFinite(value) ? value : null
    }),
  }
}

/** Whether the student typed in a box or placed a number. */
export function hasNumberLineAnswer(question: NumberLineBlock, answer: UserAnswer): boolean {
  const { blanks, marks } = question.answer
  const saved = readNumberLineAnswer(answer, blanks.length, marks.length)
  return saved.values.some((value) => value.trim()) || saved.marks.some((mark) => mark !== null)
}

/** Right or wrong per box and per number placed (null while not placed). */
export function numberLineResults(question: NumberLineBlock, answer: UserAnswer) {
  const line = lineTicks(question.axis)
  const boxes = blankTicks(question.answer)
  const targets = markTargets(question.answer)
  const saved = readNumberLineAnswer(answer, boxes.length, targets.length)
  const ticks = line.ok ? line.ticks : []
  return {
    boxes: boxes.map((tick, i) => checkBox(saved.values[i], tick)),
    marks: targets.map((target, i) => {
      const placed = saved.marks[i]
      if (placed === null) return null
      return !!target && checkMark(placed, target, ticks)
    }),
  }
}

/** Right when every box and every number is; otherwise how many are, like matching. */
export function checkNumberLineAnswer(
  question: NumberLineBlock,
  answer: UserAnswer,
  enterAnAnswer: string,
): CheckResult {
  if (!hasNumberLineAnswer(question, answer)) return { isCorrect: false, message: enterAnAnswer }
  const results = numberLineResults(question, answer)
  const all = [...results.boxes, ...results.marks]
  const right = all.filter((result) => result === true).length
  return right === all.length
    ? { isCorrect: true }
    : { isCorrect: false, message: `${right}/${all.length}` }
}

/** `boxes: (1) 1/4, (2) ?; placed: 1/3 at 0.31`: the student's line for the tutor. */
export function formatNumberLineAnswer(question: NumberLineBlock, answer: UserAnswer): string {
  const { blanks, marks } = question.answer
  const saved = readNumberLineAnswer(answer, blanks.length, marks.length)
  const parts = []
  if (blanks.length) {
    const typed = saved.values.map((value, i) => `(${i + 1}) ${value.trim() || '?'}`)
    parts.push(`boxes: ${typed.join(', ')}`)
  }
  if (marks.length) {
    const placed = marks.map((mark, i) => `${mark} at ${saved.marks[i] ?? '?'}`)
    parts.push(`placed: ${placed.join(', ')}`)
  }
  return parts.join('; ')
}
