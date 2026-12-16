/**
 * Geometry proof answers: the problem a drawing poses, replaying the saved
 * steps, deciding when every goal is proved, and a summary for the AI chat.
 */
import { formatFactHe } from '@/lib/geometry-engine/format-he'
import { LEMMA_BY_ID } from '@/lib/geometry-engine/lemmas/index'
import {
  GIVEN_REASON,
  buildProofProblem,
  isProofComplete,
  replayProof,
  type ProofProblem,
  type ReplayedProof,
} from '@/lib/geometry-engine/proof-problem'
import type { GeometryProofBlock, UserAnswer } from '../types'

// One problem per drawing: the derived facts are worth computing once.
const problems = new WeakMap<GeometryProofBlock['geometry'], ProofProblem>()

export function proofProblemOf(question: GeometryProofBlock): ProofProblem {
  const cached = problems.get(question.geometry)
  if (cached) return cached
  const problem = buildProofProblem(question.geometry)
  problems.set(question.geometry, problem)
  return problem
}

/**
 * The saved steps that still hold. Answers come back from browser storage
 * unvalidated, so replaying drops anything malformed and stops there.
 */
export function replayProofAnswer(question: GeometryProofBlock, answer: UserAnswer): ReplayedProof {
  const problem = proofProblemOf(question)
  const saved = answer.type === 'geometryProof' && Array.isArray(answer.steps) ? answer.steps : []
  return replayProof(problem, saved)
}

export function isGeometryProofSolved(question: GeometryProofBlock, answer: UserAnswer): boolean {
  return isProofComplete(proofProblemOf(question), replayProofAnswer(question, answer).state)
}

/** The reason as the student sees it: the theorem's name, or "given". */
export function reasonLabel(reason: string, givenLabel: string): string {
  return reason === GIVEN_REASON ? givenLabel : (LEMMA_BY_ID[reason]?.nameHe ?? reason)
}

/** Each step as "claim (reason)", and whether every goal is proved. */
export function formatGeometryProofAnswer(
  question: GeometryProofBlock,
  answer: UserAnswer,
): string {
  const { steps, state } = replayProofAnswer(question, answer)
  const lines = steps.map(
    (step) => `${formatFactHe(step.claim)} (${reasonLabel(step.reason, 'נתון')})`,
  )
  const count = `${steps.length} ${steps.length === 1 ? 'step' : 'steps'}`
  const solved = isProofComplete(proofProblemOf(question), state) ? ', proved' : ''
  return `${count}${lines.length ? `: ${lines.join('; ')}` : ''}${solved}`
}
