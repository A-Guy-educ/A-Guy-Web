import { describe, it, expect } from 'vitest'
import {
  checkQuestionAnswer,
  getInitialAnswer,
  isAutoGradedAnswer,
} from '@/ui/web/exerciserenderer/utils/answerChecking'
import { formatAlgebraAnswer } from '@/ui/web/exerciserenderer/utils/algebraAnswer'
import { isClientGradedSubmission } from '@/ui/web/exerciserenderer/utils/questionAttemptReporter'
import type { UserAnswer } from '@/ui/web/exerciserenderer/types'
import type { QuestionAlgebraBlock } from '@/infra/types/exercise'
import { algebraExpressionOf } from '@/infra/math/algebra/algebra_analysis'
import { lineLatex } from '@/infra/math/algebra/algebra_print'
import { correctMoves } from '@/infra/math/algebra/algebra_solver'

const MESSAGES = {
  invalidAnswerType: 'Invalid answer type',
  selectTrueFalse: 'Select true/false',
  noCorrectAnswer: 'No correct answer',
  selectAnAnswer: 'Select an answer',
  enterAnAnswer: 'Enter an answer',
  unknownVariant: 'Unknown variant',
  validationFailed: 'Validation failed',
  validationError: 'Validation error',
  connectionError: 'Connection error',
}

// Admin's default block: 3(x − 2) + 2(x + 1), opening brackets.
const block: QuestionAlgebraBlock = {
  id: 'q1',
  type: 'question_algebra',
  prompt: { type: 'rich_text', format: 'md-math-v1', value: '', mediaIds: [] },
  technique: 'expand',
  source: '3(x - 2) + 2(x + 1)',
}
const SOLVED = ['3x - 6 + 2\\left(x + 1\\right)', '3x - 6 + 2x + 2', '5x - 4']
const answer = (steps: unknown): UserAnswer => ({ type: 'algebra', steps }) as UserAnswer

describe('algebra answer checking', () => {
  it('starts with no lines', () => {
    expect(getInitialAnswer(block)).toEqual({ type: 'algebra', steps: [] })
  })

  it('is correct once the last line is the final form', async () => {
    const solved = await checkQuestionAnswer(block, answer(SOLVED), MESSAGES)
    const partial = await checkQuestionAnswer(block, answer(SOLVED.slice(0, 2)), MESSAGES)
    expect(solved.isCorrect).toBe(true)
    expect(partial.isCorrect).toBe(false)
    expect(isAutoGradedAnswer(block, answer(SOLVED))).toBe(true)
    expect(isAutoGradedAnswer(block, answer(SOLVED.slice(0, 2)))).toBe(false)
  })

  it('rejects lines that are not correct moves, and malformed saved answers', async () => {
    const skipped = await checkQuestionAnswer(block, answer(['5x - 4']), MESSAGES)
    expect(skipped.isCorrect).toBe(false)
    expect(isAutoGradedAnswer(block, answer('5x - 4'))).toBe(false)
    expect(isAutoGradedAnswer(block, answer([1, 2, 3]))).toBe(false)
    const empty = await checkQuestionAnswer(block, answer([]), MESSAGES)
    expect(empty).toEqual({ isCorrect: false, message: MESSAGES.selectAnAnswer })
  })

  it('never counts a block whose source does not parse as solved', async () => {
    const broken = { ...block, source: '3(x - ' }
    expect((await checkQuestionAnswer(broken, answer(SOLVED), MESSAGES)).isCorrect).toBe(false)
    expect(isAutoGradedAnswer(broken, answer(SOLVED))).toBe(false)
  })
})

describe('algebra answer reporting', () => {
  it('summarises the lines for the AI chat', () => {
    expect(formatAlgebraAnswer(block, answer(SOLVED))).toBe(`3 lines: ${SOLVED.join(', ')}, solved`)
    expect(formatAlgebraAnswer(block, answer(SOLVED.slice(0, 1)))).toBe(`1 line: ${SOLVED[0]}`)
    expect(formatAlgebraAnswer(block, answer(null))).toBe('0 lines')
  })

  it('prints order-of-operations lines with × and ÷, as the student sees them', () => {
    const order: QuestionAlgebraBlock = {
      ...block,
      technique: 'order',
      source: '20 \\div (2 + 3) \\times 2 - 1',
    }
    const [bracket] = correctMoves(algebraExpressionOf(order)!, 'order')
    const summary = formatAlgebraAnswer(order, answer([bracket.key]))
    expect(summary).toBe(`1 line: ${lineLatex(bracket.result, 'order')}`)
    expect(summary).toContain('\\div')
    expect(summary).toContain('\\times')
  })

  it('records a verdict for the teacher dashboard only once a line is chosen', () => {
    expect(isClientGradedSubmission(block, answer(SOLVED))).toBe(true)
    expect(isClientGradedSubmission(block, answer([]))).toBe(false)
    expect(isClientGradedSubmission(block, answer([1]))).toBe(false)
  })
})
