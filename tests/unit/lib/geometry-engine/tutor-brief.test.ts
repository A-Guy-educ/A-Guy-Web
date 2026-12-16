import { describe, expect, it } from 'vitest'
import {
  buildProofProblem,
  checkStep,
  replayProof,
  type ProofStep,
} from '@/lib/geometry-engine/proof-problem'
import { describeProofForTutor, type RejectedStep } from '@/lib/geometry-engine/tutor-brief'
import type { Fact } from '@/lib/geometry-engine/types'
import { ISOSCELES_ALTITUDE } from './fixtures/proofProblems'

const problem = buildProofProblem(ISOSCELES_ALTITUDE)
const AG_AG: Fact = { kind: 'segment_eq', a: ['A', 'G'], b: ['A', 'G'] }
const CONGRUENT: Fact = { kind: 'triangle_congruent', t1: ['E', 'A', 'G'], t2: ['F', 'A', 'G'] }
const GOAL: Fact = { kind: 'segment_eq', a: ['G', 'E'], b: ['G', 'F'] }

function brief(steps: readonly ProofStep[], rejected: RejectedStep | null = null) {
  return describeProofForTutor(ISOSCELES_ALTITUDE, problem, replayProof(problem, steps), rejected)
}

describe('describeProofForTutor', () => {
  it('puts the drawing into words: its points and its lines with the points on them', () => {
    const text = brief([])
    expect(text).toContain('points A, B, C, D, E, F, G')
    expect(text).toContain('lines A-E-B, A-F-C, B-D-C, A-G-D, E-G-F')
    expect(text).toContain('Given: △ABC')
    expect(text).toContain('AD ⊥ BC')
    expect(text).toContain('Prove: GE = GF')
    expect(text).toContain("Student's proof so far: no steps yet")
  })

  it('lists the student’s steps with the theorem each one used', () => {
    const text = brief([{ claim: AG_AG, reason: 'reflexive_segment_eq' }])
    expect(text).toContain('1. AG = AG (שוויון רפלקסיבי של קטע)')
  })

  it('gives the engine’s checked path to the goal from where the student is', () => {
    const text = brief([{ claim: AG_AG, reason: 'reflexive_segment_eq' }])
    expect(text).toContain(
      '- GE = GF: 2 more steps; a checked path: 1) △GEA ≅ △GFA (משפט חפיפה צ.ז.צ); ' +
        '2) GE = GF (צלעות מתאימות במשולשים חופפים שוות)',
    )
  })

  it('says why the last step was turned down', () => {
    const text = brief([{ claim: AG_AG, reason: 'reflexive_segment_eq' }], {
      claim: CONGRUENT,
      reason: 'congruence_sss',
    })
    expect(text).toContain(
      'Last step turned down: △EAG ≅ △FAG with reason משפט חפיפה צ.צ.צ; ' +
        'the claim is true, but that reason does not prove it',
    )
  })

  it('leaves out a turned-down step that holds by now', () => {
    const steps: ProofStep[] = [
      { claim: AG_AG, reason: 'reflexive_segment_eq' },
      { claim: CONGRUENT, reason: 'congruence_sas' },
    ]
    expect(brief(steps, { claim: CONGRUENT, reason: null })).not.toContain('turned down')
  })

  it('marks a proved goal as proved', () => {
    const first = checkStep(problem, problem.initialState, AG_AG, null)
    if (!first.ok) throw new Error('step rejected')
    const steps: ProofStep[] = [
      first.step,
      { claim: CONGRUENT, reason: 'congruence_sas' },
      { claim: GOAL, reason: 'cpctc_side' },
    ]
    expect(brief(steps)).toContain('- GE = GF: proved')
  })
})
