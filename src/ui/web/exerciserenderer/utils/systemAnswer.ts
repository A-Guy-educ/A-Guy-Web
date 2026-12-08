/**
 * System answers: reading the saved method and moves, deciding when both x and
 * y are found, and a one-line summary for the AI chat.
 */
import { replaySystem, startSystem, systemStage } from '@/infra/math/system/system_moves'
import { readSavedMethod, readSavedMoves } from '@/infra/math/system/system_saved'
import { systemPairOf } from '@/infra/math/system/system_source'
import { systemAnswerSummary } from '@/infra/math/system/system_summary'
import type { SystemMethod, SystemMove } from '@/infra/math/system/system_types'
import type { QuestionEquationBlock, UserAnswer } from '../types'

/**
 * The method and moves of a system answer. Answers come back from browser
 * storage unvalidated, so moves are kept only up to the first unreadable one;
 * an answer of another type (saved before the author switched modes) is empty.
 */
export function readSystemAnswer(answer: UserAnswer): {
  method: SystemMethod | null
  moves: SystemMove[]
} {
  if (answer.type !== 'system') return { method: null, moves: [] }
  return { method: readSavedMethod(answer.method), moves: readSavedMoves(answer.moves) }
}

/** Every saved move replays and both x and y are found. */
export function isSystemSolved(question: QuestionEquationBlock, answer: UserAnswer): boolean {
  const pair = systemPairOf(question)
  const { moves } = readSystemAnswer(answer)
  if (!pair || !moves.length) return false
  const states = replaySystem(startSystem(pair), moves)
  const last = states.at(-1)
  return states.length === moves.length && !!last && systemStage(last) === 'done'
}

/** "substitution, 2 moves: y = -2x + 7; …", with ", solved" when done. */
export function formatSystemAnswer(question: QuestionEquationBlock, answer: UserAnswer): string {
  const pair = systemPairOf(question)
  const { method, moves } = readSystemAnswer(answer)
  if (!pair) return `${moves.length} moves`
  return systemAnswerSummary(startSystem(pair), question.systemMethod ?? method, moves)
}
