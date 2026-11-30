// @vitest-environment jsdom
/**
 * Guest trial (try-first-exercise test) in the browser: free text is checked
 * against the accepted answers without calling validate-answer, nothing that
 * needs an account is posted, answers stay in memory, and the first checked
 * answer records `guestExerciseAnswered` once.
 *
 * guestTrialMode is module state, so each test imports a fresh copy.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { QuestionFreeResponseBlock } from '@/ui/web/exerciserenderer/types'

const mockTrackOnboardingStep = vi.hoisted(() => vi.fn())

vi.mock('@/client/utils/guest-session-beacon', () => ({
  trackOnboardingStep: mockTrackOnboardingStep,
}))

const messages = {
  invalidAnswerType: 'invalidAnswerType',
  selectTrueFalse: 'selectTrueFalse',
  noCorrectAnswer: 'noCorrectAnswer',
  selectAnAnswer: 'selectAnAnswer',
  enterAnAnswer: 'enterAnAnswer',
  unknownVariant: 'unknownVariant',
  validationFailed: 'validationFailed',
  validationError: 'validationError',
  connectionError: 'connectionError',
}

const question = {
  id: 'q1',
  type: 'question_free_response',
  prompt: { type: 'rich_text', format: 'md-math-v1', value: 'Solve', mediaIds: [] },
  answer: { acceptedAnswers: ['x = 4'] },
} as unknown as QuestionFreeResponseBlock

const attempt = { lessonId: 'l1', exerciseId: 'e1' }

async function loadModules({ guestTrial }: { guestTrial: boolean }) {
  vi.resetModules()
  const mode = await import('@/client/state/learningState/guestTrialMode')
  mode.setGuestTrialMode(guestTrial)
  return {
    mode,
    checking: await import('@/ui/web/exerciserenderer/utils/answerChecking'),
    reporter: await import('@/ui/web/exerciserenderer/utils/questionAttemptReporter'),
    storage: await import('@/ui/web/exerciserenderer/utils/exerciseStateStorage'),
  }
}

const freeResponse = (value: string) => ({ type: 'free_response' as const, value })

describe('guest trial — browser-side checks', () => {
  let fetchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ success: true, data: { isCorrect: true } }), { status: 200 }),
      )
    vi.stubGlobal('fetch', fetchMock)
    mockTrackOnboardingStep.mockReset()
    window.localStorage.clear()
  })

  afterEach(() => vi.unstubAllGlobals())

  it('checks free text against the accepted answers without calling validate-answer', async () => {
    const { checking } = await loadModules({ guestTrial: true })
    const check = (value: string) =>
      checking.checkQuestionAnswer(question, freeResponse(value), messages, attempt)

    await expect(check('x=4')).resolves.toEqual({ isCorrect: true })
    await expect(check('4')).resolves.toEqual({ isCorrect: true })
    await expect(check('$4$')).resolves.toEqual({ isCorrect: true })
    // No AI fallback: a different but equivalent form is marked wrong.
    await expect(check('8/2')).resolves.toEqual({ isCorrect: false })
    await expect(check('five')).resolves.toEqual({ isCorrect: false })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('still asks validate-answer for signed-in students', async () => {
    const { checking } = await loadModules({ guestTrial: false })
    await checking.checkQuestionAnswer(question, freeResponse('8/2'), messages, attempt)
    expect(fetchMock).toHaveBeenCalledWith('/api/exercises/validate-answer', expect.anything())
    expect(mockTrackOnboardingStep).not.toHaveBeenCalled()
  })

  it('records guestExerciseAnswered once, on the first checked answer of any kind', async () => {
    const { checking, reporter } = await loadModules({ guestTrial: true })

    reporter.reportQuestionAttempt(attempt, 'q0', 'hint')
    expect(mockTrackOnboardingStep).not.toHaveBeenCalled()

    reporter.reportQuestionAttempt(attempt, 'q0', 'wrong')
    await checking.checkQuestionAnswer(question, freeResponse('4'), messages, attempt)
    reporter.reportQuestionAttempt(attempt, 'q0', 'correct')

    expect(mockTrackOnboardingStep).toHaveBeenCalledTimes(1)
    expect(mockTrackOnboardingStep).toHaveBeenCalledWith('guestExerciseAnswered')
    // Question attempts need an account: nothing is posted.
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('records the step from a free-text check too', async () => {
    const { checking } = await loadModules({ guestTrial: true })
    expect(checking.gradeGuestFreeResponse(question, 'nope')).toEqual({ isCorrect: false })
    expect(mockTrackOnboardingStep).toHaveBeenCalledWith('guestExerciseAnswered')
  })

  it('keeps answers in memory only — never in localStorage or the sync queue', async () => {
    const { mode, storage } = await loadModules({ guestTrial: true })
    storage.patchExerciseStateBlock('e1', 'q1', {
      answer: freeResponse('4'),
      checkResult: { isCorrect: true },
    })

    expect(storage.readExerciseState('e1')?.answers.q1).toEqual(freeResponse('4'))
    expect(window.localStorage.length).toBe(0)

    mode.setGuestTrialMode(false)
    expect(storage.readExerciseState('e1')).toBeNull()
  })

  it('leaves storage as it was for signed-in students', async () => {
    const { storage } = await loadModules({ guestTrial: false })
    storage.patchExerciseStateBlock('e1', 'q1', { answer: freeResponse('4') })
    expect(window.localStorage.getItem('a-guy:exercise-state:v1:e1')).toContain('"q1"')
  })
})
