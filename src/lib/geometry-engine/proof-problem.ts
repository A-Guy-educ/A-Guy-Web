/**
 * A geometry drawing with a `proof` as a problem the engine checks: the facts
 * the student starts from, the goals, checking a new step, and replaying the
 * saved steps (to restore an answer or to grade it).
 *
 * A step is a claim plus its reason: a lemma id, or `given` for a fact the
 * problem states. In easy mode the engine finds the lemma and the step keeps
 * it, so a replay never has to search.
 */
import type { GeometrySpecV1 } from '@/infra/contracts/graphics/geometry.v1'
import {
  GeometryProofFactSchema,
  geometryProofFactPoints,
  type GeometryProofFact,
  type GeometryProofV1,
} from '@/infra/contracts/graphics/geometry-proof.v1'
import { factKey } from './canonical'
import { computeOnLineFacts, drawnLineOrders } from './derive-between'
import { computeDerivedGeometryFacts } from './derive-facts'
import { ALL_LEMMAS } from './lemmas/index'
import { specToFacts } from './spec-to-facts'
import type { Fact, FactKind, Lemma, PointName } from './types'
import {
  hasFact,
  initState,
  validateEasy,
  validateHard,
  type ProofState,
  type StepResult,
} from './validator'

/** The reason for restating a fact the problem gives. */
export const GIVEN_REASON = 'given'

/** `hard`: the student picks each reason. `easy`: the engine finds it. */
export type ProofMode = 'easy' | 'hard'

export interface ProofStep {
  claim: Fact
  /** A lemma id, or `GIVEN_REASON`. */
  reason: string
}

export type GeometryProofSpec = GeometrySpecV1 & { proof: GeometryProofV1 }

export interface ProofProblem {
  pointNames: readonly PointName[]
  /** Each drawn line with the points on it, in order (see `drawnLineOrders`). */
  lines: readonly (readonly PointName[])[]
  initialState: ProofState
  /** The givens to list: the author's and the drawing's marks, without points on lines and the like. */
  shownGivens: readonly Fact[]
  goals: readonly Fact[]
  startMode: ProofMode
}

/** Facts about how the drawing is put together, not worth listing as givens. */
const STRUCTURAL_KINDS: ReadonlySet<FactKind> = new Set<FactKind>([
  'between',
  'ray_between',
  'segment_exists',
  'triangle_exists',
  'collinear',
])

function uniqueFacts(facts: readonly Fact[]): Fact[] {
  const seen = new Set<string>()
  return facts.filter((fact) => {
    const key = factKey(fact)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function buildProofProblem(spec: GeometryProofSpec): ProofProblem {
  const drawing = specToFacts(spec)
  const authored: readonly Fact[] = spec.proof.givens ?? []
  const derived = [
    ...computeOnLineFacts(drawing.placedPoints, drawing.segments),
    ...computeDerivedGeometryFacts(drawing.placedPoints),
  ]
  return {
    pointNames: drawing.pointNames,
    lines: drawnLineOrders(drawing.placedPoints, drawing.segments),
    initialState: initState([...drawing.facts, ...authored, ...derived]),
    shownGivens: uniqueFacts([...authored, ...drawing.facts]).filter(
      (fact) => !STRUCTURAL_KINDS.has(fact.kind),
    ),
    goals: spec.proof.goals,
    startMode: spec.proof.mode ?? 'hard',
  }
}

export type StepFailure = Extract<StepResult, { ok: false }>

export type StepRejection =
  /** `given` was picked for a fact the problem doesn't give. */
  | { why: 'not_given' }
  /** A lemma was picked for a fact the problem gives. */
  | { why: 'is_given' }
  /** The claim is already in the proof. */
  | { why: 'already_proved' }
  /** The claim holds, but not for the reason picked. */
  | { why: 'wrong_reason' }
  /** The reason doesn't justify the claim (or, in easy mode, none does); the engine says how close it got. */
  | { why: 'not_justified'; failure: StepFailure }

export type StepOutcome =
  { ok: true; step: ProofStep; state: ProofState } | ({ ok: false } & StepRejection)

/**
 * Check one step against the proof so far. `reason` is null in easy mode,
 * where the engine looks for a lemma that justifies the claim.
 */
export function checkStep(
  problem: ProofProblem,
  state: ProofState,
  claim: Fact,
  reason: string | null,
): StepOutcome {
  const isGiven = hasFact(problem.initialState, claim)
  if (reason === GIVEN_REASON || (reason === null && isGiven)) {
    return isGiven
      ? { ok: true, step: { claim, reason: GIVEN_REASON }, state }
      : { ok: false, why: 'not_given' }
  }
  if (isGiven) return { ok: false, why: 'is_given' }
  if (hasFact(state, claim)) return { ok: false, why: 'already_proved' }

  if (reason === null) {
    const result = validateEasy(claim, state)
    return result.ok
      ? { ok: true, step: { claim, reason: result.lemma.id }, state: result.state }
      : { ok: false, why: 'not_justified', failure: result }
  }

  const result = validateHard(claim, reason, state)
  if (result.ok) return { ok: true, step: { claim, reason }, state: result.state }
  const holdsAnyway = validateEasy(claim, state, ALL_LEMMAS, { skipSuggestions: true }).ok
  return holdsAnyway
    ? { ok: false, why: 'wrong_reason' }
    : { ok: false, why: 'not_justified', failure: result }
}

/**
 * A claim read back from storage: a well-formed fact naming only the
 * drawing's points. Anything else (a malformed or tampered answer) is null,
 * so only drawing letters, symbols and theorem names ever reach the tutor.
 */
export function readSavedClaim(problem: ProofProblem, value: unknown): Fact | null {
  const parsed = GeometryProofFactSchema.safeParse(value)
  if (!parsed.success) return null
  const names = new Set(problem.pointNames)
  const claim: GeometryProofFact = parsed.data
  return geometryProofFactPoints(claim).every((name) => names.has(name)) ? claim : null
}

function readSavedStep(problem: ProofProblem, value: unknown): ProofStep | null {
  const step = value as { claim?: unknown; reason?: unknown } | null
  if (!step || typeof step.reason !== 'string') return null
  const claim = readSavedClaim(problem, step.claim)
  return claim ? { claim, reason: step.reason } : null
}

export interface ReplayedProof {
  state: ProofState
  /** The saved steps that still hold, up to the first that doesn't. */
  steps: readonly ProofStep[]
}

/** Re-check saved steps in order. Stops at the first malformed or rejected one. */
export function replayProof(problem: ProofProblem, saved: readonly unknown[]): ReplayedProof {
  let state = problem.initialState
  const steps: ProofStep[] = []
  for (const value of saved) {
    const step = readSavedStep(problem, value)
    if (!step) break
    const outcome = checkStep(problem, state, step.claim, step.reason)
    if (!outcome.ok) break
    state = outcome.state
    steps.push(outcome.step)
  }
  return { state, steps }
}

export function isGoalProved(state: ProofState, goal: Fact): boolean {
  return hasFact(state, goal)
}

export function isProofComplete(problem: ProofProblem, state: ProofState): boolean {
  return problem.goals.every((goal) => isGoalProved(state, goal))
}

/** The lemmas that can conclude a claim of this kind: the reasons to offer for it. */
export function lemmasConcluding(kind: FactKind): readonly Lemma[] {
  return ALL_LEMMAS.filter((lemma) => lemma.conclusion.kind === kind)
}
