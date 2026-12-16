// @vitest-environment jsdom
/**
 * A help request (hint, guiding question, solution) carries the student's
 * work on the question, read when the help is asked for, so the AI's answer
 * fits where the student is in a geometry proof.
 */
import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useHelpSystem } from '@/ui/web/exerciserenderer/hooks/useHelpSystem'
import type { QuestionBlock } from '@/ui/web/exerciserenderer/types'
import { geometryProofBlock } from './fixtures/geometryProofBlocks'

vi.mock('@/ui/web/exerciserenderer/utils/questionAttemptReporter', () => ({
  reportQuestionAttempt: vi.fn(),
}))

const question = geometryProofBlock() as unknown as QuestionBlock

function captureHelpActions() {
  const details: Array<Record<string, unknown>> = []
  const listener = (e: Event) => details.push((e as CustomEvent).detail)
  window.addEventListener('exercise-help-action', listener)
  return { details, stop: () => window.removeEventListener('exercise-help-action', listener) }
}

describe('useHelpSystem — the student’s work', () => {
  let stop = () => {}
  afterEach(() => stop())

  it('sends the latest work with an AI hint and an AI guiding question', () => {
    const capture = captureHelpActions()
    stop = capture.stop
    let work = 'PROOF: 1 step'
    const { result } = renderHook(() =>
      useHelpSystem({
        questionBlocks: [question],
        lessonId: 'lesson-1',
        exerciseId: 'ex-1',
        describeWork: (id) => (id === question.id ? work : undefined),
      }),
    )

    act(() => result.current.handleHintClick(question.id))
    work = 'PROOF: 2 steps'
    act(() => result.current.handleGuidingClick(question.id))

    expect(capture.details.map((d) => [d.type, d.studentWork])).toEqual([
      ['hint', 'PROOF: 1 step'],
      ['guiding', 'PROOF: 2 steps'],
    ])
  })

  it('sends no work for a question without any', () => {
    const capture = captureHelpActions()
    stop = capture.stop
    const { result } = renderHook(() =>
      useHelpSystem({ questionBlocks: [question], lessonId: 'lesson-1', exerciseId: 'ex-1' }),
    )
    act(() => result.current.handleHintClick(question.id))
    expect(capture.details[0]?.studentWork).toBeUndefined()
  })
})
