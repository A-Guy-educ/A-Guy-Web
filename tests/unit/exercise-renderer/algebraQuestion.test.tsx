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

const t = (key: string) => key
let latest: UserAnswer = { type: 'algebra', steps: [] }

// Admin's default block: 3(x − 2) + 2(x + 1), opening brackets.
const algebraBlock = (settings: Partial<QuestionAlgebraBlock> = {}): QuestionAlgebraBlock => ({
  id: 'q1',
  type: 'question_algebra',
  prompt: { type: 'rich_text', format: 'md-math-v1', value: '', mediaIds: [] },
  technique: 'expand',
  source: '3(x - 2) + 2(x + 1)',
  ...settings,
})
const orderBlock = (settings: Partial<QuestionAlgebraBlock> = {}) =>
  algebraBlock({ technique: 'order', source: '3+4\\times2-5', ...settings })

function Harness({
  block,
  onWrongChoice,
}: {
  block: QuestionAlgebraBlock
  onWrongChoice: () => void
}) {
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

const play = (block: QuestionAlgebraBlock, onWrongChoice = vi.fn()) => {
  render(<Harness block={block} onWrongChoice={onWrongChoice} />)
  return onWrongChoice
}

const saved = () => (latest.type === 'algebra' ? latest.steps : [])

/** The options on screen, in order, for the line the student is on. */
function currentOptions(block: QuestionAlgebraBlock) {
  const start = algebraExpressionOf(block)
  if (!start) throw new Error('the block should parse')
  const played = replayAlgebra(start, block.technique, saved())
  const line = played.at(-1)?.result ?? start
  return generateAlgebraOptions(line, block.technique, `q1:0:${played.length}`)
}

const NOT_OPTIONS = /algebraLevel|equationHint|algebraUndo|algebraReset|algebraCheck/
const optionButtons = () =>
  screen.getAllByRole('button').filter((b) => !NOT_OPTIONS.test(b.textContent ?? ''))

const choose = (block: QuestionAlgebraBlock, correct: boolean) => {
  const options = currentOptions(block)
  const index = options.findIndex((o) => o.correct === correct)
  fireEvent.click(optionButtons()[index])
  return options[index]
}

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })

afterEach(() => {
  cleanup()
  latest = { type: 'algebra', steps: [] }
})

describe('AlgebraQuestion', { timeout: 20_000 }, () => {
  it('notes a mistake, then walks correct lines to the final form', () => {
    const block = algebraBlock({ autoLevel: false })
    const onWrongChoice = play(block)
    const wrongIndex = currentOptions(block).findIndex((o) => !o.correct)
    const wrong = choose(block, false)
    if (wrong.correct) throw new Error('expected a wrong option')
    expect(screen.getByRole('status').textContent).toContain(NOTE_KEYS[wrong.reason])
    expect(optionButtons()[wrongIndex]).toHaveProperty('disabled', true)
    expect(saved()).toEqual([])
    expect(onWrongChoice).toHaveBeenCalledTimes(1)

    for (let step = 0; step < 5 && !screen.queryByText('algebraSolved'); step++) {
      choose(block, true)
    }

    expect(screen.getByText('algebraSolved')).toBeTruthy()
    expect(screen.getAllByText(/algebraMove/).length).toBe(3)
    expect(isAlgebraSolved(block, latest)).toBe(true)
    expect(onWrongChoice).toHaveBeenCalledTimes(1)
  })

  it('order of operations: offers operations and notes one done out of turn', () => {
    const block = orderBlock({ autoLevel: false })
    play(block)
    expect(screen.getByText('algebraPromptOrder')).toBeTruthy()
    const wrong = choose(block, false)
    if (wrong.correct) throw new Error('expected a wrong option')
    expect(screen.getByRole('status').textContent).toContain(NOTE_KEYS[wrong.reason])
    choose(block, true)
    choose(block, true)
    choose(block, true)
    expect(screen.getByText('algebraSolved')).toBeTruthy()
    expect(screen.queryByText('algebraCheckTitle')).toBeNull()
    expect(isAlgebraSolved(block, latest)).toBe(true)
  })

  it('order of operations at level 2: fills the blank of the next line', () => {
    const onWrongChoice = play(orderBlock({ startLevel: 2, autoLevel: false }))
    expect(screen.getByText('algebraCompleteOrder')).toBeTruthy()
    type('algebraBlankField', '7')
    fireEvent.click(screen.getByText('algebraCheck'))
    expect(screen.getByText('algebraBlankWrong')).toBeTruthy()
    expect(onWrongChoice).toHaveBeenCalledTimes(1)
    type('algebraBlankField', '8')
    fireEvent.click(screen.getByText('algebraCheck'))
    expect(saved()).toHaveLength(1)
    expect(onWrongChoice).toHaveBeenCalledTimes(1)
  })

  it('order of operations at level 3: the hint starts the line', () => {
    const onWrongChoice = play(orderBlock({ startLevel: 3, autoLevel: false }))
    type('algebraLineField', '11 - 5')
    fireEvent.click(screen.getByText('algebraCheck'))
    expect(screen.getByText('algebraLineWrong')).toBeTruthy()
    expect(onWrongChoice).toHaveBeenCalledTimes(1)
    type('algebraLineField', '')
    fireEvent.click(screen.getByText('equationHint'))
    expect(screen.getByText('algebraHintLineStarted')).toBeTruthy()
    expect(screen.getByLabelText('algebraLineField')).toHaveProperty('value', '3 + ')
    type('algebraLineField', '3 + 8 - 5')
    fireEvent.click(screen.getByText('algebraCheck'))
    expect(saved()).toHaveLength(1)
    expect(onWrongChoice).toHaveBeenCalledTimes(1)
  })

  it('opening brackets at level 2: the opened bracket is the blank', () => {
    play(algebraBlock({ startLevel: 2, autoLevel: false }))
    type('algebraBlankField', '3x - 6')
    fireEvent.click(screen.getByText('algebraCheck'))
    expect(saved()).toEqual(['3x - 6 + 2\\left(x + 1\\right)'])
  })

  it('counts an unreadable line as a failed check', () => {
    const onWrongChoice = play(algebraBlock({ startLevel: 3, autoLevel: false }))
    type('algebraLineField', '3x - (')
    fireEvent.click(screen.getByText('algebraCheck'))
    expect(screen.getByText('algebraTypedUnreadable')).toBeTruthy()
    expect(onWrongChoice).toHaveBeenCalledTimes(1)
    expect(saved()).toEqual([])
  })

  it('moves up a level after two clean steps', () => {
    const block = orderBlock({ source: '2+3\\times4-1+5' })
    play(block)
    choose(block, true)
    choose(block, true)
    expect(screen.getByText('equationLevelUp')).toBeTruthy()
    expect(screen.getByText('algebraCompleteOrder')).toBeTruthy()
  })

  it('reports a level change to the host and follows a saved level', () => {
    const onLevelChange = vi.fn()
    const block = algebraBlock()
    const props = {
      question: block,
      onChange: vi.fn(),
      t,
      onIndependenceLevelChange: onLevelChange,
    }
    const answer: UserAnswer = { type: 'algebra', steps: [] }
    const { rerender } = render(<AlgebraQuestion {...props} answer={answer} />)
    fireEvent.click(screen.getByRole('button', { name: /algebraLevel3/ }))
    expect(onLevelChange).toHaveBeenCalledWith(3)

    rerender(<AlgebraQuestion {...props} answer={answer} independenceLevel={2} />)
    expect(screen.getByText('algebraComplete')).toBeTruthy()
  })

  it('start over clears the lines', () => {
    const block = algebraBlock()
    play(block)
    choose(block, true)
    expect(saved()).toHaveLength(1)

    fireEvent.click(screen.getByRole('button', { name: /algebraReset/ }))
    expect(latest).toEqual({ type: 'algebra', steps: [] })
  })

  it('a locked answer hides the levels, the options and start over', () => {
    const answer: UserAnswer = { type: 'algebra', steps: ['3x - 6 + 2\\left(x + 1\\right)'] }
    render(
      <AlgebraQuestion
        question={algebraBlock()}
        answer={answer}
        onChange={vi.fn()}
        disabled
        t={t}
      />,
    )
    expect(screen.queryByText('algebraPrompt')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
