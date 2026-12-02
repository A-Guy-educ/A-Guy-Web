import { describe, it, expect } from 'vitest'
import type { QuestionEquationBlock } from '@/infra/types/exercise'
import {
  checkQuestionAnswer,
  getInitialAnswer,
  isAutoGradedAnswer,
} from '@/ui/web/exerciserenderer/utils/answerChecking'
import { isClientGradedSubmission } from '@/ui/web/exerciserenderer/utils/questionAttemptReporter'
import {
  formatEquationAnswer,
  readEquationOperations,
} from '@/ui/web/exerciserenderer/utils/equationAnswer'
import type { EquationOperation } from '@/infra/math/equation/equation_types'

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

const block: QuestionEquationBlock = {
  id: 'q1',
  type: 'question_equation',
  prompt: { type: 'rich_text', format: 'md-math-v1', value: '', mediaIds: [] },
  equation: { left: '2x + 3', right: 'x + 8' },
  steps: [
    {
      id: 's1',
      options: [
        { id: 'o1', label: '-3' },
        { id: 'o2', label: '-x' },
      ],
      correctOptionId: 'o2',
      result: { left: 'x + 3', right: '8' },
    },
    {
      id: 's2',
      options: [
        { id: 'o1', label: '+3' },
        { id: 'o2', label: '-3' },
      ],
      correctOptionId: 'o2',
      result: { left: 'x', right: '5' },
    },
  ],
}

const answerAt = (completedSteps: number) => ({ type: 'equation' as const, completedSteps })

describe('equation answer checking', () => {
  it('starts with no completed steps', () => {
    expect(getInitialAnswer(block)).toEqual(answerAt(0))
  })

  it('is correct only once every step is done', async () => {
    expect((await checkQuestionAnswer(block, answerAt(2), MESSAGES)).isCorrect).toBe(true)
    expect((await checkQuestionAnswer(block, answerAt(1), MESSAGES)).isCorrect).toBe(false)
  })

  it('asks for an answer when no step was done', async () => {
    const result = await checkQuestionAnswer(block, answerAt(0), MESSAGES)
    expect(result).toEqual({ isCorrect: false, message: MESSAGES.selectAnAnswer })
  })

  it('auto-grades only the final step', () => {
    expect(isAutoGradedAnswer(block, answerAt(1))).toBe(false)
    expect(isAutoGradedAnswer(block, answerAt(2))).toBe(true)
  })

  it('only records a verdict once a step was done', () => {
    expect(isClientGradedSubmission(block, answerAt(0))).toBe(false)
    expect(isClientGradedSubmission(block, answerAt(1))).toBe(true)
  })
})

describe('dynamic mode', () => {
  const dynamic: QuestionEquationBlock = {
    ...block,
    mode: 'dynamic',
    steps: [],
    source: '2x + 3 - x = 5 + 3',
  }
  const legacy: QuestionEquationBlock = {
    ...block,
    mode: 'dynamic',
    steps: [],
    linear: { a: 2, b: 3, c: 1, d: 8 },
  }
  const answerWith = (operations: EquationOperation[]) => ({
    type: 'equation' as const,
    completedSteps: operations.length,
    operations,
  })
  const collect: EquationOperation = { kind: 'collect' }
  const minusX: EquationOperation = { kind: 'add_x', value: { n: -1, d: 1 } }
  const minus3: EquationOperation = { kind: 'add_number', value: { n: -3, d: 1 } }
  const plus4: EquationOperation = { kind: 'add_number', value: { n: 4, d: 1 } }
  const minus4: EquationOperation = { kind: 'add_number', value: { n: -4, d: 1 } }

  it('is correct once the chosen operations isolate x, detours included', async () => {
    const solved = await checkQuestionAnswer(
      dynamic,
      answerWith([plus4, collect, minus4, minus3]),
      MESSAGES,
    )
    const partial = await checkQuestionAnswer(dynamic, answerWith([collect]), MESSAGES)
    expect(solved.isCorrect).toBe(true)
    expect(partial.isCorrect).toBe(false)
    expect(isAutoGradedAnswer(dynamic, answerWith([collect, minus3]))).toBe(true)
    expect(isAutoGradedAnswer(dynamic, answerWith([collect]))).toBe(false)
  })

  it('still grades blocks saved with integer coefficients', async () => {
    const solved = await checkQuestionAnswer(legacy, answerWith([minusX, minus3]), MESSAGES)
    const partial = await checkQuestionAnswer(legacy, answerWith([minusX]), MESSAGES)
    expect(solved.isCorrect).toBe(true)
    expect(partial.isCorrect).toBe(false)
  })

  it('multiplies out a fraction', () => {
    const fractional = { ...dynamic, source: '\\frac{x}{2}+1=4' }
    const times2: EquationOperation = { kind: 'multiply', value: { n: 2, d: 1 } }
    const minus2: EquationOperation = { kind: 'add_number', value: { n: -2, d: 1 } }
    expect(isAutoGradedAnswer(fractional, answerWith([times2, minus2]))).toBe(true)
    expect(isAutoGradedAnswer(fractional, answerWith([times2]))).toBe(false)
  })

  it('is never solved when the equation is missing or does not parse', async () => {
    for (const broken of [
      { ...dynamic, source: '2x + 3' },
      { ...dynamic, source: undefined },
    ]) {
      expect(isAutoGradedAnswer(broken, answerWith([collect, minus3]))).toBe(false)
      const result = await checkQuestionAnswer(broken, answerWith([collect, minus3]), MESSAGES)
      expect(result.isCorrect).toBe(false)
    }
  })

  it('does not count moves after one that no longer applies', () => {
    const timesOne: EquationOperation = { kind: 'multiply', value: { n: 1, d: 1 } }
    expect(isAutoGradedAnswer(legacy, answerWith([minusX, timesOne, minus3]))).toBe(false)
  })

  it('treats a saved answer without operations as no moves', async () => {
    const result = await checkQuestionAnswer(dynamic, answerAt(2), MESSAGES)
    expect(result.isCorrect).toBe(false)
  })

  it('ignores a malformed operations list instead of throwing', () => {
    const malformed = [
      { kind: 'divide', value: { n: 0, d: 1 } },
      { kind: 'multiply', value: { n: 0, d: 1 } },
      { kind: 'subtract', value: { n: 2, d: 1 } },
      { kind: 'add_x', value: { n: 1.5, d: 0 } },
      { kind: 'multiply' },
      { kind: 'add_number', value: null },
      null,
      'collect',
    ] as unknown as EquationOperation[]
    for (const bad of malformed) {
      expect(readEquationOperations(answerWith([collect, bad]))).toEqual([])
      expect(() => isAutoGradedAnswer(dynamic, answerWith([collect, bad, minus3]))).not.toThrow()
      expect(isAutoGradedAnswer(dynamic, answerWith([collect, bad, minus3]))).toBe(false)
    }
  })

  it('accepts every move kind, rewrites and splits without a value', () => {
    const moves: EquationOperation[] = [
      collect,
      { kind: 'expand' },
      { kind: 'factor' },
      { kind: 'zero_product' },
      { kind: 'sqrt' },
      plus4,
      minusX,
      { kind: 'add_x2', value: { n: -1, d: 1 } },
      { kind: 'multiply', value: { n: 2, d: 1 } },
      { kind: 'divide', value: { n: -3, d: 2 } },
    ]
    expect(readEquationOperations(answerWith(moves))).toEqual(moves)
    const noValue = { kind: 'add_x2' } as unknown as EquationOperation
    expect(readEquationOperations(answerWith([noValue]))).toEqual([])
  })

  describe('quadratics', () => {
    const quadratic: QuestionEquationBlock = { ...dynamic, source: 'x^2 - 5x + 6 = 0' }
    const factor: EquationOperation = { kind: 'factor' }
    const split: EquationOperation = { kind: 'zero_product' }
    const plus2: EquationOperation = { kind: 'add_number', value: { n: 2, d: 1 } }
    const plus3: EquationOperation = { kind: 'add_number', value: { n: 3, d: 1 } }

    it('is correct only once every alternative reads x = k', async () => {
      const solved = await checkQuestionAnswer(
        quadratic,
        answerWith([factor, split, plus2, plus3]),
        MESSAGES,
      )
      expect(solved.isCorrect).toBe(true)
      expect(isAutoGradedAnswer(quadratic, answerWith([factor, split, plus2]))).toBe(false)
      expect(isAutoGradedAnswer(quadratic, answerWith([factor, split]))).toBe(false)
    })

    it('takes the square root into two alternatives', () => {
      const square = { ...dynamic, source: 'x^2 = 9' }
      expect(isAutoGradedAnswer(square, answerWith([{ kind: 'sqrt' }]))).toBe(true)
    })

    it('does not count moves after the whole line is solved', () => {
      const extra = [factor, split, plus2, plus3, plus2]
      expect(isAutoGradedAnswer(quadratic, answerWith(extra))).toBe(false)
    })

    it('summarises the split for the chat', () => {
      expect(formatEquationAnswer(quadratic, answerWith([factor, split, plus2, plus3]))).toBe(
        '4 moves: factor, each factor = 0, +2, +3, solved',
      )
    })
  })

  it('summarises moves for the chat', () => {
    expect(formatEquationAnswer(legacy, answerWith([minusX]))).toBe('1 moves: -x')
    expect(formatEquationAnswer(dynamic, answerWith([collect, minus3]))).toBe(
      '2 moves: combine like terms, -3, solved',
    )
    expect(formatEquationAnswer(block, answerAt(1))).toBe('1/2 steps')
  })
})
