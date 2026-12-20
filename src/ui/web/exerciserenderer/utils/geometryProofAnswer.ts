/**
 * Geometry proof answers: the problem a drawing poses, replaying the saved
 * steps, deciding when every goal is proved, and what the AI tutor reads.
 */
import {
  buildProofProblem,
  isProofComplete,
  readSavedClaim,
  replayProof,
  type ProofProblem,
  type ReplayedProof,
} from '@/lib/geometry-engine/proof-problem'
import { describeProofForTutor, type RejectedStep } from '@/lib/geometry-engine/tutor-brief'
import { isGeometryProof, type GeometryProofBlock, type UserAnswer } from '../types'
import { readExerciseState } from './exerciseStateStorage'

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

/**
 * The step turned down last, as saved with the answer. Null when there is
 * none or it doesn't read as a claim about this drawing.
 */
export function readRejectedStep(
  question: GeometryProofBlock,
  answer: UserAnswer,
): RejectedStep | null {
  if (answer.type !== 'geometryProof' || !answer.rejected) return null
  const { claim, reason } = answer.rejected as { claim?: unknown; reason?: unknown }
  const read = readSavedClaim(proofProblemOf(question), claim)
  if (!read || (reason !== null && typeof reason !== 'string')) return null
  return { claim: read, reason }
}

// Planning the path to a goal takes up to a few hundred ms: brief each proof state once.
const briefs = new WeakMap<GeometryProofBlock['geometry'], Map<string, string>>()
const BRIEFS_PER_PROOF = 20

/** The proof in progress as the AI tutor reads it. */
export function geometryProofTutorContext(
  question: GeometryProofBlock,
  answer: UserAnswer,
): string {
  const proof = replayProofAnswer(question, answer)
  const rejected = readRejectedStep(question, answer)
  const key = JSON.stringify([proof.steps, rejected])
  const cache = briefs.get(question.geometry) ?? new Map<string, string>()
  briefs.set(question.geometry, cache)
  const known = cache.get(key)
  if (known) return known
  const brief = describeProofForTutor(question.geometry, proofProblemOf(question), proof, rejected)
  if (cache.size >= BRIEFS_PER_PROOF) cache.delete(cache.keys().next().value!)
  cache.set(key, brief)
  return brief
}

const NO_STEPS: UserAnswer = { type: 'geometryProof', steps: [] }

/**
 * The tutor's view of every geometry proof among these blocks, from the
 * answers saved for the exercise. Null when the blocks hold no proof.
 */
export function geometryProofWorkContext(
  exerciseId: string,
  blocks: ReadonlyArray<{ type: string }>,
): string | null {
  const proofs = blocks.filter(isGeometryProof)
  if (proofs.length === 0) return null
  const answers = readExerciseState(exerciseId)?.answers ?? {}
  return proofs
    .map((block) => geometryProofTutorContext(block, answers[block.id] ?? NO_STEPS))
    .join('\n\n')
}
