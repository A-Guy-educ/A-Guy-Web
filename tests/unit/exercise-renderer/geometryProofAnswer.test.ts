import { describe, expect, it } from 'vitest'
import { formatExerciseContextMessage } from '@/infra/llm/exercise-context'
import type { UserAnswer } from '@/ui/web/exerciserenderer/types'
import {
  checkQuestionAnswer,
  getInitialAnswer,
  isAutoGradedAnswer,
  type AnswerErrorMessages,
} from '@/ui/web/exerciserenderer/utils/answerChecking'
import {
  formatGeometryProofAnswer,
  isGeometryProofSolved,
} from '@/ui/web/exerciserenderer/utils/geometryProofAnswer'
import { isClientGradedSubmission } from '@/ui/web/exerciserenderer/utils/questionAttemptReporter'
import { ISOSCELES_PROOF, geometryProofBlock } from './fixtures/geometryProofBlocks'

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
  it('summarises the student’s steps with their reasons', () => {
    expect(formatGeometryProofAnswer(block, answer(ISOSCELES_PROOF))).toBe(
      '3 steps: AG = AG (שוויון רפלקסיבי של קטע); △EAG ≅ △FAG (משפט חפיפה צ.ז.צ); ' +
        'GE = GF (צלעות מתאימות במשולשים חופפים שוות), proved',
    )
  })

  it('describes the task in the exercise context, not a proof', () => {
    const context = formatExerciseContextMessage('Isosceles', [block])
    expect(context).toContain('[Question: Geometry proof]')
    expect(context).toContain('Prove: GE = GF')
    expect(context).toContain('AD ⊥ BC')
    expect(context).not.toContain('△EAG')
  })
})
