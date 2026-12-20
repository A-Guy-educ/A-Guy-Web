import { describe, expect, it } from 'vitest'
import {
  buildProofProblem,
  checkStep,
  isProofComplete,
  type ProofProblem,
} from '@/lib/geometry-engine/proof-problem'
import { planProof } from '@/lib/geometry-engine/proof-plan'
import type { Fact } from '@/lib/geometry-engine/types'
import type { ProofState } from '@/lib/geometry-engine/validator'
import {
  ISOSCELES_ALTITUDE,
  PARALLELOGRAM_BISECTOR,
  PARALLELOGRAM_DIAGONAL,
} from './fixtures/proofProblems'

// Generous, so the tests don't depend on the machine's speed; the app plans in 500ms.
const ROOMY = { timeMs: 10_000 }

/** Take easy-mode steps; every one has to be accepted. */
function walk(problem: ProofProblem, claims: readonly Fact[]): ProofState {
  return claims.reduce((state, claim) => {
    const outcome = checkStep(problem, state, claim, null)
    if (!outcome.ok) throw new Error(`step rejected (${outcome.why})`)
    return outcome.state
  }, problem.initialState)
}

/** Plan the goal from `state` and replay the plan through the step checker. */
function planAndReplay(problem: ProofProblem, state: ProofState) {
  const plan = planProof(problem.goals[0]!, state, problem, ROOMY)
  if (!plan) throw new Error('no plan found')
  const end = plan.reduce((current, step) => {
    const outcome = checkStep(problem, current, step.claim, step.lemma.id)
    if (!outcome.ok) throw new Error(`planned step rejected (${outcome.why})`)
    return outcome.state
  }, state)
  return { plan, end }
}

describe('planProof', () => {
  it('fills the open vertex: GE = GF needs △EAG ≅ △FAG, and that needs AG = AG', () => {
    const problem = buildProofProblem(ISOSCELES_ALTITUDE)
    const { plan, end } = planAndReplay(problem, problem.initialState)
    expect(plan.map((step) => step.lemma.id)).toEqual([
      'reflexive_segment_eq',
      'congruence_sas',
      'cpctc_side',
    ])
    expect(isProofComplete(problem, end)).toBe(true)
  })

  it('chases angles through a middle angle: ∠DAE = ∠DEA = ∠BAE', () => {
    const problem = buildProofProblem(PARALLELOGRAM_BISECTOR)
    const { plan, end } = planAndReplay(problem, problem.initialState)
    expect(plan.at(-1)?.lemma.id).toBe('transitive_angle_eq')
    expect(isProofComplete(problem, end)).toBe(true)
  })

  it('picks up from where the student is', () => {
    const problem = buildProofProblem(ISOSCELES_ALTITUDE)
    const state = walk(problem, [{ kind: 'segment_eq', a: ['A', 'G'], b: ['A', 'G'] }])
    const { plan } = planAndReplay(problem, state)
    expect(plan.map((step) => step.lemma.id)).toEqual(['congruence_sas', 'cpctc_side'])
  })

  it('plans the rest of a longer proof once the student is partway', () => {
    const problem = buildProofProblem(PARALLELOGRAM_DIAGONAL)
    const state = walk(problem, [
      { kind: 'angle_eq', a: ['D', 'A', 'C'], b: ['B', 'C', 'A'] },
      { kind: 'angle_eq', a: ['D', 'A', 'E'], b: ['B', 'C', 'F'] },
    ])
    const { plan, end } = planAndReplay(problem, state)
    expect(plan[0]?.lemma.id).toBe('congruence_sas')
    expect(isProofComplete(problem, end)).toBe(true)
  })

  it('gives up within its time budget', () => {
    const problem = buildProofProblem(PARALLELOGRAM_DIAGONAL)
    const started = Date.now()
    expect(planProof(problem.goals[0]!, problem.initialState, problem, { timeMs: 50 })).toBeNull()
    expect(Date.now() - started).toBeLessThan(1000)
  })

  it('has nothing to plan for a fact already known', () => {
    const problem = buildProofProblem(ISOSCELES_ALTITUDE)
    const given = ISOSCELES_ALTITUDE.proof.givens![2]!
    expect(planProof(given, problem.initialState, problem)).toEqual([])
  })
})
