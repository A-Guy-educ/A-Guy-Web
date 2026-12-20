// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { formatExerciseContextMessage } from '@/infra/llm/exercise-context'
import type { UserAnswer } from '@/ui/web/exerciserenderer/types'
import {
  checkQuestionAnswer,
  getInitialAnswer,
  isAutoGradedAnswer,
  type AnswerErrorMessages,
} from '@/ui/web/exerciserenderer/utils/answerChecking'
import { writeExerciseState } from '@/ui/web/exerciserenderer/utils/exerciseStateStorage'
import {
  geometryProofTutorContext,
  geometryProofWorkContext,
  isGeometryProofSolved,
  readRejectedStep,
  replayProofAnswer,
} from '@/ui/web/exerciserenderer/utils/geometryProofAnswer'
import { isClientGradedSubmission } from '@/ui/web/exerciserenderer/utils/questionAttemptReporter'
import {
  ISOSCELES_PROOF,
  geometryProofBlock,
  plainGeometryBlock,
} from './fixtures/geometryProofBlocks'

const block = geometryProofBlock()
const answer = (steps: readonly unknown[]) =>
  ({ type: 'geometryProof', steps }) as unknown as UserAnswer
const messages = {
  invalidAnswerType: 'invalid',
  selectAnAnswer: 'answer first',
} as AnswerErrorMessages

describe('grading a geometry proof', () => {
  it('starts with no steps', () => {
    expect(getInitialAnswer(block)).toEqual({ type: 'geometryProof', steps: [] })
  })

  it('is solved once every goal is proved', () => {
    expect(isGeometryProofSolved(block, answer(ISOSCELES_PROOF))).toBe(true)
    expect(isGeometryProofSolved(block, answer(ISOSCELES_PROOF.slice(0, 2)))).toBe(false)
  })

  it('grades itself on the last step, like algebra', () => {
    expect(isAutoGradedAnswer(block, answer(ISOSCELES_PROOF))).toBe(true)
    expect(isAutoGradedAnswer(block, answer(ISOSCELES_PROOF.slice(0, 1)))).toBe(false)
  })

  it('checks a proof for "check all": empty, unfinished, finished', async () => {
    await expect(checkQuestionAnswer(block, answer([]), messages)).resolves.toEqual({
      isCorrect: false,
      message: 'answer first',
    })
    await expect(
      checkQuestionAnswer(block, answer(ISOSCELES_PROOF.slice(0, 2)), messages),
    ).resolves.toEqual({ isCorrect: false })
    await expect(checkQuestionAnswer(block, answer(ISOSCELES_PROOF), messages)).resolves.toEqual({
      isCorrect: true,
    })
  })

  it('ignores steps that do not replay, as a stored answer may hold', () => {
    const tampered = [ISOSCELES_PROOF[2], ISOSCELES_PROOF[0], ISOSCELES_PROOF[1]]
    expect(isGeometryProofSolved(block, answer(tampered))).toBe(false)
    expect(isGeometryProofSolved(block, { type: 'geometryProof', steps: 'x' } as never)).toBe(false)
  })

  it('records an attempt once there is a step', () => {
    expect(isClientGradedSubmission(block, answer([]))).toBe(false)
    expect(isClientGradedSubmission(block, answer(ISOSCELES_PROOF.slice(0, 1)))).toBe(true)
  })
})

describe('what the AI sees', () => {
  it('briefs the tutor on the student’s steps, with their reasons', () => {
    const text = geometryProofTutorContext(block, answer(ISOSCELES_PROOF.slice(0, 2)))
    expect(text).toContain('1. AG = AG (שוויון רפלקסיבי של קטע)')
    expect(text).toContain('2. △EAG ≅ △FAG (משפט חפיפה צ.ז.צ)')
    expect(text).toContain('- GE = GF: 1 more step')
  })

  it('reads back the step turned down last, only if it names the drawing’s points', () => {
    const rejected = { claim: ISOSCELES_PROOF[2]!.claim, reason: null }
    const withRejected = { type: 'geometryProof', steps: [], rejected } as UserAnswer
    expect(readRejectedStep(block, withRejected)).toEqual(rejected)

    const foreign = { kind: 'segment_eq', a: ['A', 'X'], b: ['A', 'X'] }
    const tampered = {
      type: 'geometryProof',
      steps: [],
      rejected: { claim: foreign, reason: null },
    }
    expect(readRejectedStep(block, tampered as UserAnswer)).toBeNull()
    const junk = { type: 'geometryProof', steps: [], rejected: { claim: 'AB=CD', reason: 7 } }
    expect(readRejectedStep(block, junk as unknown as UserAnswer)).toBeNull()
  })

  it('drops saved steps that name points outside the drawing', () => {
    const foreign = { claim: { kind: 'segment_eq', a: ['A', 'X'], b: ['A', 'X'] }, reason: 'x' }
    expect(replayProofAnswer(block, answer([foreign, ISOSCELES_PROOF[0]])).steps).toEqual([])
  })

  it('reads the saved proofs for the chat view, and nothing when a section has none', () => {
    writeExerciseState('ex-geo', {
      answers: { [block.id]: answer(ISOSCELES_PROOF.slice(0, 1)) },
      checkResults: {},
      hasChecked: {},
      svgAnswers: {},
      svgCheckResults: {},
    })
    expect(geometryProofWorkContext('ex-geo', [block])).toContain('1. AG = AG')
    expect(geometryProofWorkContext('ex-geo', [plainGeometryBlock()])).toBeNull()
  })

  it('describes the task in the exercise context, not a proof', () => {
    const context = formatExerciseContextMessage('Isosceles', [block])
    expect(context).toContain('[Question: Geometry proof]')
    expect(context).toContain('Prove: GE = GF')
    expect(context).toContain('AD ⊥ BC')
    expect(context).not.toContain('△EAG')
  })
})
