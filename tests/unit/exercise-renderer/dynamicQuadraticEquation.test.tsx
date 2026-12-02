// @vitest-environment jsdom
// Ported from A-Guy-Admin tests/unit/exercise-renderer/dynamicEquationQuestion.test.tsx.
import React, { useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { QuestionEquationBlock } from '@/infra/types/exercise'
import { EquationQuestion } from '@/ui/web/exerciserenderer/questions/EquationQuestion'
import { checkQuestionAnswer } from '@/ui/web/exerciserenderer/utils/answerChecking'
import type { UserAnswer } from '@/ui/web/exerciserenderer/types'
import { generateOptions } from '@/infra/math/equation/equation_options'
import { activeIndex, applyMoves, isHelpful } from '@/infra/math/equation/equation_solver'
import { dynamicEquationOf } from '@/infra/math/equation/equation_source'

const block: QuestionEquationBlock = {
  id: 'q1',
  type: 'question_equation',
  mode: 'dynamic',
  prompt: { type: 'rich_text', format: 'md-math-v1', value: '', mediaIds: [] },
  equation: { left: 'x^2 - 5x + 6', right: '0' },
  steps: [],
  source: 'x^2 - 5x + 6 = 0',
}
const t = (key: string) => key
let latest: UserAnswer = { type: 'equation', completedSteps: 0 }

function Harness() {
  const [answer, setAnswer] = useState<UserAnswer>({ type: 'equation', completedSteps: 0 })
  const onChange = (next: UserAnswer) => {
    latest = next
    setAnswer(next)
  }
  return <EquationQuestion question={block} answer={answer} onChange={onChange} t={t} />
}

/** Index of a helpful option for the alternative being solved. */
function helpfulIndex() {
  const start = dynamicEquationOf(block)
  const operations = latest.type === 'equation' ? (latest.operations ?? []) : []
  const state = start && applyMoves(start, operations)
  if (!state) throw new Error('the block should replay')
  const active = state[activeIndex(state)]
  const options = generateOptions(active, `q1:0:${operations.length}`)
  return options.findIndex((op) => isHelpful(active, op))
}

const optionButtons = () =>
  screen.getAllByRole('button').filter((b) => !b.textContent?.includes('equationReset'))

afterEach(cleanup)

describe('dynamic quadratic equation', { timeout: 20_000 }, () => {
  it('splits into alternatives and checks every solution', async () => {
    render(<Harness />)
    let sawSplit = false
    for (let step = 0; step < 8 && !screen.queryByText('equationSolved'); step++) {
      fireEvent.click(optionButtons()[helpfulIndex()])
      sawSplit ||= screen.queryAllByText('equationOr').length > 0
    }
    expect(screen.getByText('equationSolved')).toBeTruthy()
    expect(sawSplit).toBe(true)
    expect(screen.getAllByText('equationCheckTitle')).toHaveLength(1)
    const result = await checkQuestionAnswer(block, latest, {
      invalidAnswerType: '',
      selectTrueFalse: '',
      noCorrectAnswer: '',
      selectAnAnswer: '',
      enterAnAnswer: '',
      unknownVariant: '',
      validationFailed: '',
      validationError: '',
      connectionError: '',
    })
    expect(result.isCorrect).toBe(true)
  })
})
