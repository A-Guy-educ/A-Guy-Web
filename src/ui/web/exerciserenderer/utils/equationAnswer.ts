/**
 * Equation answers: reading saved dynamic-mode operations, deciding when the
 * equation is solved, and a one-line summary for the AI chat.
 */
import { operationLatex } from '@/infra/math/equation/equation_latex'
import { applyMoves, stateSolutions } from '@/infra/math/equation/equation_solver'
import { dynamicEquationOf } from '@/infra/math/equation/equation_source'
import type { EquationOperation } from '@/infra/math/equation/equation_types'
import type { QuestionEquationBlock, UserAnswer } from '../types'

type EquationAnswer = Extract<UserAnswer, { type: 'equation' }>

/** Moves that carry a fraction: both-sides operations. */
const VALUE_KINDS: ReadonlySet<string> = new Set([
  'add_number',
  'add_x',
  'add_x2',
  'multiply',
  'divide',
])

/** Moves without a value: rewrites and splits. */
const VALUELESS_KINDS: ReadonlySet<string> = new Set([
  'collect',
  'expand',
  'factor',
  'zero_product',
  'sqrt',
])

/** Chat wording for moves that have no math label. */
const MOVE_SUMMARIES: Partial<Record<EquationOperation['kind'], string>> = {
  collect: 'combine like terms',
  expand: 'open brackets',
  zero_product: 'each factor = 0',
  sqrt: 'square root of both sides',
}

function isOperation(value: unknown): value is EquationOperation {
  if (typeof value !== 'object' || value === null) return false
  const { kind, value: fraction } = value as {
    kind?: unknown
    value?: { n?: unknown; d?: unknown }
  }
  if (typeof kind !== 'string') return false
  if (VALUELESS_KINDS.has(kind)) return true
  if (!VALUE_KINDS.has(kind)) return false
  const n = fraction?.n
  const d = fraction?.d
  if (!Number.isInteger(n) || !Number.isInteger(d) || (d as number) <= 0) return false
  // The engine throws on a zero divisor; ×0 would wipe the equation.
  return !((kind === 'divide' || kind === 'multiply') && n === 0)
}

/**
 * The dynamic-mode operations in a saved answer. Answers come back from
 * browser storage unvalidated, so a malformed list counts as no moves rather
 * than crashing the replay; answers saved before dynamic mode have none.
 */
export function readEquationOperations(answer: UserAnswer): EquationOperation[] {
  if (answer.type !== 'equation' || !Array.isArray(answer.operations)) return []
  return answer.operations.every(isOperation) ? answer.operations : []
}

/**
 * Steps mode: every authored step is done. Dynamic mode: the chosen
 * operations leave x alone on one side (in every alternative, after a split).
 */
export function isEquationSolved(question: QuestionEquationBlock, answer: EquationAnswer): boolean {
  if (question.mode !== 'dynamic') return answer.completedSteps >= question.steps.length
  const start = dynamicEquationOf(question)
  const final = start && applyMoves(start, readEquationOperations(answer))
  return !!final && stateSolutions(final) !== null
}

export function formatEquationAnswer(
  question: QuestionEquationBlock,
  answer: EquationAnswer,
): string {
  if (question.mode !== 'dynamic') {
    return `${answer.completedSteps}/${question.steps.length} steps`
  }
  const operations = readEquationOperations(answer)
  const moves = operations
    .map((op) => operationLatex(op) ?? MOVE_SUMMARIES[op.kind] ?? op.kind)
    .join(', ')
  const solved = isEquationSolved(question, answer) ? ', solved' : ''
  return `${operations.length} moves${moves && `: ${moves}`}${solved}`
}
