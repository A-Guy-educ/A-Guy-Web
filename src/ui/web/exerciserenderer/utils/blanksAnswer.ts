/**
 * Fill-in answers (a free-response block with `answer.blanks`): reading what
 * is in each blank, grading in the browser, and a one-line summary for the AI
 * chat. Never sent to validate-answer.
 */
import { checkBlanks, type FillBlank } from '@/infra/math/blanks/blanks_match'
import type { CheckResult, UserAnswer } from '../types'

/**
 * What is in each blank of a fill-in answer. Answers come back from browser
 * storage unvalidated, and one saved before the question had blanks has none.
 */
export function readBlankValues(answer: UserAnswer): string[] {
  if (answer.type !== 'blanks' || !Array.isArray(answer.values)) return []
  return answer.values.map((value) => (typeof value === 'string' ? value : ''))
}

/** At least one blank has something in it. */
export const hasBlankValue = (answer: UserAnswer) =>
  readBlankValues(answer).some((value) => value.trim())

/** Right when every blank is; otherwise says how many are right, like matching. */
export function checkBlankAnswer(
  blanks: FillBlank[],
  answer: UserAnswer,
  enterAnAnswer: string,
): CheckResult {
  if (!hasBlankValue(answer)) return { isCorrect: false, message: enterAnAnswer }
  const right = checkBlanks(blanks, readBlankValues(answer)).filter(Boolean).length
  return right === blanks.length
    ? { isCorrect: true }
    : { isCorrect: false, message: `${right}/${blanks.length}` }
}

/** "(1) 4, (2) 0.5" */
export const formatBlanksAnswer = (answer: UserAnswer) =>
  readBlankValues(answer)
    .map((value, i) => `(${i + 1}) ${value}`)
    .join(', ')
