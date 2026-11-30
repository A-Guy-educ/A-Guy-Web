/**
 * Algebra answers: reading the saved line keys, deciding when the technique is
 * finished, and a one-line summary for the AI chat.
 */
import { algebraExpressionOf } from '@/infra/math/algebra/algebra_analysis'
import { isAlgebraDone, replayAlgebra } from '@/infra/math/algebra/algebra_solver'
import type { QuestionAlgebraBlock, UserAnswer } from '../types'

/**
 * The chosen line keys of an algebra answer. Answers come back from browser
 * storage unvalidated, so anything but a list of strings counts as no lines.
 */
export function readAlgebraSteps(answer: UserAnswer): string[] {
  if (answer.type !== 'algebra' || !Array.isArray(answer.steps)) return []
  return answer.steps.every((step) => typeof step === 'string') ? answer.steps : []
}

/** Every saved line replays as a correct move and the last one is finished. */
export function isAlgebraSolved(question: QuestionAlgebraBlock, answer: UserAnswer): boolean {
  const start = algebraExpressionOf(question)
  const steps = readAlgebraSteps(answer)
  if (!start || !steps.length) return false
  const played = replayAlgebra(start, question.technique, steps)
  const last = played.at(-1)
  return played.length === steps.length && !!last && isAlgebraDone(last.result, question.technique)
}

export function formatAlgebraAnswer(question: QuestionAlgebraBlock, answer: UserAnswer): string {
  const steps = readAlgebraSteps(answer)
  const count = `${steps.length} ${steps.length === 1 ? 'line' : 'lines'}`
  const solved = isAlgebraSolved(question, answer) ? ', solved' : ''
  return `${count}${steps.length ? `: ${steps.join(', ')}` : ''}${solved}`
}
