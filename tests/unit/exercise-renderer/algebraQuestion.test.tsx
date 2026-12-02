// @vitest-environment jsdom
import React, { useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AlgebraQuestion } from '@/ui/web/exerciserenderer/questions/AlgebraQuestion'
import { isAlgebraSolved } from '@/ui/web/exerciserenderer/utils/algebraAnswer'
import type { UserAnswer } from '@/ui/web/exerciserenderer/types'
import type { QuestionAlgebraBlock } from '@/infra/types/exercise'
import { NOTE_KEYS } from '@/ui/web/exerciserenderer/questions/AlgebraQuestion/algebraLabels'
import { generateAlgebraOptions } from '@/infra/math/algebra/algebra_options'
import { algebraExpressionOf } from '@/infra/math/algebra/algebra_analysis'
import { replayAlgebra } from '@/infra/math/algebra/algebra_solver'

// Admin's default block: 3(x − 2) + 2(x + 1), opening brackets.
const block: QuestionAlgebraBlock = {
  id: 'q1',
  type: 'question_algebra',
  prompt: { type: 'rich_text', format: 'md-math-v1', value: '', mediaIds: [] },
  technique: 'expand',
  source: '3(x - 2) + 2(x + 1)',
}
const t = (key: string) => key
let latest: UserAnswer = { type: 'algebra', steps: [] }

function Harness({ onWrongChoice }: { onWrongChoice: () => void }) {
  const [answer, setAnswer] = useState<UserAnswer>({ type: 'algebra', steps: [] })
  const onChange = (next: UserAnswer) => {
    latest = next
    setAnswer(next)
  }
  return (
    <AlgebraQuestion
      question={block}
      answer={answer}
      onChange={onChange}
      onWrongChoice={onWrongChoice}
      t={t}
    />
  )
}

/** The options on screen, in order, for the line the student is on. */
function currentOptions() {
  const start = algebraExpressionOf(block)
  if (!start) throw new Error('default block should parse')
  const steps = latest.type === 'algebra' ? latest.steps : []
  const played = replayAlgebra(start, block.technique, steps)
  const line = played.at(-1)?.result ?? start
  return generateAlgebraOptions(line, block.technique, `q1:0:${played.length}`)
}

const optionButtons = () =>
  screen.getAllByRole('button').filter((b) => !b.textContent?.includes('algebraReset'))

afterEach(() => {
  cleanup()
  latest = { type: 'algebra', steps: [] }
})

describe('AlgebraQuestion', { timeout: 20_000 }, () => {
  it('notes a mistake, then walks correct lines to the final form', () => {
    const onWrongChoice = vi.fn()
    render(<Harness onWrongChoice={onWrongChoice} />)

    const options = currentOptions()
    const wrongIndex = options.findIndex((o) => !o.correct)
    const wrong = options[wrongIndex]
    if (wrong.correct) throw new Error('expected a wrong option')
    fireEvent.click(optionButtons()[wrongIndex])
    expect(screen.getByRole('status').textContent).toContain(NOTE_KEYS[wrong.reason])
    expect(optionButtons()[wrongIndex]).toHaveProperty('disabled', true)
    expect(latest).toEqual({ type: 'algebra', steps: [] })
    expect(onWrongChoice).toHaveBeenCalledTimes(1)

    for (let step = 0; step < 5 && !screen.queryByText('algebraSolved'); step++) {
      const index = currentOptions().findIndex((o) => o.correct)
      fireEvent.click(optionButtons()[index])
    }

    expect(screen.getByText('algebraSolved')).toBeTruthy()
    expect(screen.getAllByText(/algebraMove/).length).toBe(3)
    expect(isAlgebraSolved(block, latest)).toBe(true)
    expect(onWrongChoice).toHaveBeenCalledTimes(1)
  })

  it('start over clears the lines', () => {
    render(<Harness onWrongChoice={vi.fn()} />)
    fireEvent.click(optionButtons()[currentOptions().findIndex((o) => o.correct)])
    expect(latest.type === 'algebra' && latest.steps.length).toBe(1)

    fireEvent.click(screen.getByRole('button', { name: /algebraReset/ }))
    expect(latest).toEqual({ type: 'algebra', steps: [] })
  })

  it('a locked answer hides the options and start over', () => {
    const answer: UserAnswer = { type: 'algebra', steps: ['3x - 6 + 2\\left(x + 1\\right)'] }
    render(<AlgebraQuestion question={block} answer={answer} onChange={vi.fn()} disabled t={t} />)
    expect(screen.queryByText('algebraPrompt')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
