/**
 * Fill-in blanks are graded in the browser: never sent to validate-answer,
 * recorded through /api/attempts like other client-graded questions, routed
 * to ExerciseRenderer in the chat view, and described to the AI without
 * their answers.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  checkQuestionAnswer,
  getInitialAnswer,
  type AnswerErrorMessages,
} from '@/ui/web/exerciserenderer/utils/answerChecking'
import { formatBlanksAnswer } from '@/ui/web/exerciserenderer/utils/blanksAnswer'
import { isClientGradedSubmission } from '@/ui/web/exerciserenderer/utils/questionAttemptReporter'
import type {
  FillBlank,
  QuestionFreeResponseBlock,
  UserAnswer,
} from '@/ui/web/exerciserenderer/types'
import type { ExerciseBlockGroup } from '@/infra/types/exercise'
import { formatExerciseContextMessage } from '@/infra/llm/exercise-context'
import { isChatNativeSection } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/ChatLessonView/bubbles/ExerciseSectionBubble'

const messages = new Proxy({} as AnswerErrorMessages, { get: (_, key) => String(key) })

const block = (blanks?: FillBlank[]): QuestionFreeResponseBlock => ({
  id: 'q1',
  type: 'question_free_response',
  prompt: {
    type: 'rich_text',
    format: 'md-math-v1',
    value: blanks ? 'לדני יש ___ תפוחים ולרון ___' : 'How many apples?',
    mediaIds: [],
  },
  answer: { acceptedAnswers: blanks ? blanks.map((b) => b.acceptedAnswers[0]) : ['4'], blanks },
})
const fillIn = block([{ acceptedAnswers: ['4'] }, { acceptedAnswers: ['1/2'] }])
const open = block()
const blanks = (...values: string[]): UserAnswer => ({ type: 'blanks', values })

const fetchMock = vi.fn(async () => Response.json({ success: true, data: { isCorrect: true } }))
const validateCalls = () =>
  fetchMock.mock.calls.filter(([input]) => String(input).includes('validate-answer')).length

beforeEach(() => {
  fetchMock.mockClear()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('grading fill-in blanks', () => {
  it('starts with one empty value per blank', () => {
    expect(getInitialAnswer(fillIn)).toEqual(blanks('', ''))
    expect(getInitialAnswer(open)).toEqual({ type: 'free_response', value: '' })
  })

  it('grades in the browser and never calls validate-answer', async () => {
    expect(await checkQuestionAnswer(fillIn, blanks('4', '0.5'), messages)).toEqual({
      isCorrect: true,
    })
    expect(await checkQuestionAnswer(fillIn, blanks('4', '0.4'), messages)).toEqual({
      isCorrect: false,
      message: '1/2',
    })
    expect(await checkQuestionAnswer(fillIn, blanks('', ' '), messages)).toEqual({
      isCorrect: false,
      message: 'enterAnAnswer',
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('still sends an ordinary open question to validate-answer', async () => {
    await checkQuestionAnswer(open, { type: 'free_response', value: '4' }, messages)
    expect(validateCalls()).toBe(1)
  })

  it('reads an answer saved before the question had blanks as empty', async () => {
    const saved: UserAnswer = { type: 'free_response', value: '4' }
    expect(await checkQuestionAnswer(fillIn, saved, messages)).toEqual({
      isCorrect: false,
      message: 'enterAnAnswer',
    })
    expect(isClientGradedSubmission(fillIn, saved)).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('recording fill-in attempts', () => {
  it('records a blanks answer with at least one value filled', () => {
    expect(isClientGradedSubmission(fillIn, blanks('4', ''))).toBe(true)
    expect(isClientGradedSubmission(fillIn, blanks('', ' '))).toBe(false)
  })

  it('leaves open free-response to validate-answer', () => {
    expect(isClientGradedSubmission(open, { type: 'free_response', value: '4' })).toBe(false)
  })

  it('formats the answer for the chat as numbered blanks', () => {
    expect(formatBlanksAnswer(blanks('4', '0.5'))).toBe('(1) 4, (2) 0.5')
  })
})

describe('fill-in blanks elsewhere', () => {
  const group = (question: QuestionFreeResponseBlock): ExerciseBlockGroup => ({
    sectionIndex: 0,
    blocks: [question] as ExerciseBlockGroup['blocks'],
  })

  it('sends a section with blanks to ExerciseRenderer in the chat view', () => {
    expect(isChatNativeSection(group(fillIn))).toBe(false)
    expect(isChatNativeSection(group(open))).toBe(true)
  })

  it('describes the blanks to the AI without their answers', () => {
    const withChoice = block([
      { acceptedAnswers: ['4'] },
      { acceptedAnswers: ['big'], choices: ['big', 'small'] },
    ])
    const context = formatExerciseContextMessage('Apples', [
      withChoice as unknown as { id: string; type: string },
    ])
    expect(context).toContain('[Question: FillInBlanks]')
    expect(context).toContain('Blanks: 2 | Choices: (2) big / small')
    expect(context).not.toContain('Accepted')
    expect(context).not.toMatch(/\b4\b/)
  })
})
