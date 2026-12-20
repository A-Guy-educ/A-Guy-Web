import { describe, expect, it } from 'vitest'
import { GeometrySpecV1Schema } from '@/infra/contracts/graphics/geometry.v1'
import {
  GIVEN_REASON,
  buildProofProblem,
  checkStep,
  isProofComplete,
  replayProof,
  type ProofProblem,
  type ProofStep,
} from '@/lib/geometry-engine/proof-problem'
import type { Fact } from '@/lib/geometry-engine/types'
import type { ProofState } from '@/lib/geometry-engine/validator'
import {
  ISOSCELES_ALTITUDE,
  PARALLELOGRAM_BISECTOR,
  PARALLELOGRAM_DIAGONAL,
  PROOF_PROBLEMS,
} from './fixtures/proofProblems'

/** Walk easy-mode claims; every one has to be accepted. */
function walkEasy(problem: ProofProblem, claims: readonly Fact[]) {
  let state: ProofState = problem.initialState
  const steps: ProofStep[] = []
  for (const claim of claims) {
    const outcome = checkStep(problem, state, claim, null)
    if (!outcome.ok) throw new Error(`step rejected (${outcome.why}): ${JSON.stringify(claim)}`)
    state = outcome.state
    steps.push(outcome.step)
  }
  return { state, steps }
}

const ISOSCELES_CLAIMS: readonly Fact[] = [
  { kind: 'segment_eq', a: ['A', 'G'], b: ['A', 'G'] },
  { kind: 'triangle_congruent', t1: ['E', 'A', 'G'], t2: ['F', 'A', 'G'] },
  { kind: 'segment_eq', a: ['G', 'E'], b: ['G', 'F'] },
]

describe('the fixture drawings', () => {
  it.each(PROOF_PROBLEMS.map((spec, i) => [i, spec] as const))(
    'problem %i passes the geometry contract',
    (_, spec) => {
      expect(GeometrySpecV1Schema.safeParse(spec).success).toBe(true)
    },
  )

  it.each(PROOF_PROBLEMS.map((spec, i) => [i, spec] as const))(
    'problem %i starts unsolved',
    (_, spec) => {
      const problem = buildProofProblem(spec)
      expect(isProofComplete(problem, problem.initialState)).toBe(false)
    },
  )
})

describe('buildProofProblem', () => {
  it('lists the author’s givens and the drawing’s marks, not points on lines', () => {
    const problem = buildProofProblem(ISOSCELES_ALTITUDE)
    const kinds = problem.shownGivens.map((fact) => fact.kind)
    expect(kinds).toContain('isosceles')
    expect(kinds).toContain('segment_eq') // AE = AF, from the drawing's ticks
    expect(kinds).not.toContain('between')
    expect(kinds).not.toContain('ray_between')
    expect(kinds).not.toContain('triangle_exists')
  })

  it('starts in hard mode unless the drawing says otherwise', () => {
    expect(buildProofProblem(ISOSCELES_ALTITUDE).startMode).toBe('hard')
    expect(buildProofProblem(PARALLELOGRAM_BISECTOR).startMode).toBe('easy')
  })
})

describe('easy mode: proving the textbook problems', () => {
  it('isosceles altitude: GE = GF in 3 steps', () => {
    const problem = buildProofProblem(ISOSCELES_ALTITUDE)
    const { state, steps } = walkEasy(problem, ISOSCELES_CLAIMS)
    expect(isProofComplete(problem, state)).toBe(true)
    expect(steps.map((s) => s.reason)).toEqual([
      'reflexive_segment_eq',
      'congruence_sas',
      'cpctc_side',
    ])
  })

  it('parallelogram diagonal: ∠EDC = ∠FBA in 5 steps, A and C read off line EF', () => {
    const problem = buildProofProblem(PARALLELOGRAM_DIAGONAL)
    const { state } = walkEasy(problem, [
      { kind: 'angle_eq', a: ['D', 'A', 'C'], b: ['B', 'C', 'A'] },
      { kind: 'angle_eq', a: ['D', 'A', 'E'], b: ['B', 'C', 'F'] },
      { kind: 'triangle_congruent', t1: ['D', 'A', 'E'], t2: ['B', 'C', 'F'] },
      { kind: 'angle_eq', a: ['A', 'D', 'E'], b: ['C', 'B', 'F'] },
      { kind: 'angle_eq', a: ['E', 'D', 'C'], b: ['F', 'B', 'A'] },
    ])
    expect(isProofComplete(problem, state)).toBe(true)
  })

  it('parallelogram bisector: AE bisects ∠BAD in 3 steps', () => {
    const problem = buildProofProblem(PARALLELOGRAM_BISECTOR)
    const { state } = walkEasy(problem, [
      { kind: 'angle_eq', a: ['D', 'A', 'E'], b: ['D', 'E', 'A'] },
      { kind: 'angle_eq', a: ['D', 'E', 'A'], b: ['B', 'A', 'E'] },
      { kind: 'angle_eq', a: ['D', 'A', 'E'], b: ['B', 'A', 'E'] },
    ])
    expect(isProofComplete(problem, state)).toBe(true)
  })

  it('accepts a restated given, with the given as its reason', () => {
    const problem = buildProofProblem(ISOSCELES_ALTITUDE)
    const outcome = checkStep(
      problem,
      problem.initialState,
      ISOSCELES_ALTITUDE.proof.givens![1]!,
      null,
    )
    expect(outcome).toMatchObject({ ok: true, step: { reason: GIVEN_REASON } })
  })

  it('explains a claim nothing justifies yet', () => {
    const problem = buildProofProblem(ISOSCELES_ALTITUDE)
    const outcome = checkStep(problem, problem.initialState, ISOSCELES_CLAIMS[2]!, null)
    expect(outcome).toMatchObject({ ok: false, why: 'not_justified' })
  })
})

describe('hard mode: the student picks the reason', () => {
  const problem = buildProofProblem(ISOSCELES_ALTITUDE)
  const afterFirst = checkStep(
    problem,
    problem.initialState,
    ISOSCELES_CLAIMS[0]!,
    'reflexive_segment_eq',
  )

  it('accepts a claim with its right reason', () => {
    expect(afterFirst.ok).toBe(true)
  })

  it('says when the claim holds but the reason is wrong', () => {
    if (!afterFirst.ok) throw new Error('first step rejected')
    const outcome = checkStep(problem, afterFirst.state, ISOSCELES_CLAIMS[1]!, 'congruence_sss')
    expect(outcome).toEqual({ ok: false, why: 'wrong_reason' })
  })

  it('rejects "given" for a fact the problem doesn’t give', () => {
    const outcome = checkStep(problem, problem.initialState, ISOSCELES_CLAIMS[2]!, GIVEN_REASON)
    expect(outcome).toEqual({ ok: false, why: 'not_given' })
  })

  it('rejects a lemma for a fact the problem gives', () => {
    const given = ISOSCELES_ALTITUDE.proof.givens![2]!
    const outcome = checkStep(problem, problem.initialState, given, 'cpctc_angle')
    expect(outcome).toEqual({ ok: false, why: 'is_given' })
  })

  it('rejects a claim already in the proof', () => {
    if (!afterFirst.ok) throw new Error('first step rejected')
    const outcome = checkStep(
      problem,
      afterFirst.state,
      ISOSCELES_CLAIMS[0]!,
      'reflexive_segment_eq',
    )
    expect(outcome).toEqual({ ok: false, why: 'already_proved' })
  })
})

describe('replayProof', () => {
  const problem = buildProofProblem(ISOSCELES_ALTITUDE)
  const { steps } = walkEasy(problem, ISOSCELES_CLAIMS)

  it('rebuilds a finished proof from its saved steps', () => {
    const replayed = replayProof(problem, JSON.parse(JSON.stringify(steps)))
    expect(replayed.steps).toEqual(steps)
    expect(isProofComplete(problem, replayed.state)).toBe(true)
  })

  it('keeps the steps before a malformed one', () => {
    const replayed = replayProof(problem, [steps[0], { claim: 'AB=CD', reason: 'x' }, steps[1]])
    expect(replayed.steps).toEqual([steps[0]])
  })

  it('stops at a step that no longer holds', () => {
    const replayed = replayProof(problem, [steps[2], steps[0]])
    expect(replayed.steps).toEqual([])
  })

  it('survives junk from storage', () => {
    expect(replayProof(problem, [null, 42, 'step']).steps).toEqual([])
  })
})
