// @vitest-environment jsdom
import React from 'react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { QuestionEquationBlock } from '@/infra/types/exercise'
import type { EquationOperation } from '@/infra/math/equation/equation_types'
import type { UserAnswer } from '@/ui/web/exerciserenderer/types'
import { EquationQuestion } from '@/ui/web/exerciserenderer/questions/EquationQuestion'

const block: QuestionEquationBlock = {
  id: 'q1',
  type: 'question_equation',
  mode: 'dynamic',
  prompt: { type: 'rich_text', format: 'md-math-v1', value: '', mediaIds: [] },
  equation: { left: '2x + 3', right: 'x + 8' },
  steps: [],
  linear: { a: 2, b: 3, c: 1, d: 8 },
}

const minusX: EquationOperation = { kind: 'add_x', value: { n: -1, d: 1 } }
const minus3: EquationOperation = { kind: 'add_number', value: { n: -3, d: 1 } }
const plus4: EquationOperation = { kind: 'add_number', value: { n: 4, d: 1 } }

function renderWith(answer: UserAnswer, disabled = false, question = block) {
  return render(
    <EquationQuestion
      question={question}
      answer={answer}
      onChange={vi.fn()}
      disabled={disabled}
      t={(key) => key}
    />,
  )
}

const played = (operations: EquationOperation[]): UserAnswer => ({
  type: 'equation',
  completedSteps: operations.length,
  operations,
})

const optionButtons = () =>
  screen.queryAllByRole('button').filter((b) => b.textContent !== 'equationReset')

afterEach(cleanup)

describe('DynamicEquationQuestion', { timeout: 20_000 }, () => {
  it('offers three options and no reset before any move', () => {
    renderWith(played([]))

    expect(optionButtons()).toHaveLength(3)
    expect(screen.queryByRole('button', { name: 'equationReset' })).toBeNull()
  })

  it('notes a detour and keeps playing', () => {
    renderWith(played([plus4]))

    expect(screen.getByText('equationNoteNumber')).toBeTruthy()
    expect(optionButtons()).toHaveLength(3)
  })

  it('shows the solved panel with the substitution check', () => {
    renderWith(played([minusX, minus3]))

    expect(screen.getByText('equationSolved')).toBeTruthy()
    expect(screen.getByText('equationCheckHolds')).toBeTruthy()
    expect(optionButtons()).toHaveLength(0)
  })

  it('keeps the played lines and solved panel but no controls when disabled', () => {
    const { container } = renderWith(played([minusX, minus3]), true)

    expect(screen.getByText('equationSolved')).toBeTruthy()
    expect(container.querySelectorAll('[class*="bg-success/10"]')).toHaveLength(2)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('starts from the original equation when a saved answer has no operations', () => {
    renderWith({ type: 'equation', completedSteps: 2 })

    expect(screen.queryByText('equationSolved')).toBeNull()
    expect(optionButtons()).toHaveLength(3)
  })
})

describe('DynamicEquationQuestion with a typed equation', { timeout: 20_000 }, () => {
  const typed = (source: string): QuestionEquationBlock => {
    const { linear: _legacy, ...rest } = block
    return { ...rest, id: 'eq-1', source }
  }
  const collectLike = typed('2x + 3 - x = 5 + 4')
  const collect: EquationOperation = { kind: 'collect' }
  const annotations = (container: HTMLElement) =>
    [...container.querySelectorAll('annotation')].map((a) => a.textContent)

  it('plays a block with only a typed equation instead of showing it solved', () => {
    renderWith(played([]), false, collectLike)

    expect(screen.queryByText('equationSolved')).toBeNull()
    expect(optionButtons()).toHaveLength(3)
  })

  it('offers combining like terms as a text button', () => {
    renderWith(played([]), false, collectLike)

    expect(screen.getByRole('button', { name: 'equationOpCollect' })).toBeTruthy()
  })

  it('captions a collect step and checks the typed equation once solved', () => {
    const { container } = renderWith(played([collect, minus3]), false, collectLike)

    expect(screen.getByText('equationOpCollect').tagName).toBe('P')
    // Helpful lines and the check's result are bold, so their LaTeX is wrapped.
    expect(annotations(container)).toEqual(
      expect.arrayContaining(['\\boldsymbol{x + 3}', '\\boldsymbol{9}', '\\boldsymbol{6}']),
    )
    expect(annotations(container).slice(-3)).toEqual([
      '\\boldsymbol{9}',
      '\\boldsymbol{=}',
      '\\boldsymbol{9}',
    ])
    expect(screen.getByText('equationSolved')).toBeTruthy()
    expect(screen.getByText('equationCheckHolds')).toBeTruthy()
  })

  it('shows a typed fraction as a fraction', () => {
    const { container } = renderWith(played([]), false, typed('\\frac{x}{2}+1=4'))

    expect(annotations(container)).toContain('\\frac{x}{2} + 1')
    expect(container.querySelector('.katex .mfrac')).not.toBeNull()
  })

  it('shows only the prompt when the typed equation does not parse', () => {
    const broken = { ...typed('2x + 3'), prompt: { ...block.prompt, value: 'Solve it' } }
    renderWith(played([collect]), false, broken)

    expect(screen.getByText('Solve it')).toBeTruthy()
    expect(screen.queryByText('equationSolved')).toBeNull()
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('notes that a number inside brackets is tied to the factor', () => {
    renderWith(
      played([{ kind: 'add_number', value: { n: 2, d: 1 } }]),
      false,
      typed('3(x - 2) = 9'),
    )

    expect(screen.getByText('equationNoteBrackets')).toBeTruthy()
  })
})

describe('DynamicEquationQuestion with a quadratic', { timeout: 20_000 }, () => {
  const { linear: _legacy, ...rest } = block
  const quadratic: QuestionEquationBlock = { ...rest, source: 'x^2 - 5x + 6 = 0' }
  const factor: EquationOperation = { kind: 'factor' }
  const split: EquationOperation = { kind: 'zero_product' }
  const plus2: EquationOperation = { kind: 'add_number', value: { n: 2, d: 1 } }
  const plus3: EquationOperation = { kind: 'add_number', value: { n: 3, d: 1 } }

  it('shows the alternatives left to right, joined by "or"', () => {
    renderWith(played([factor, split]), false, quadratic)

    const or = screen.getByText('equationOr')
    expect(or.parentElement?.getAttribute('dir')).toBe('ltr')
    expect(screen.getByText('equationOpZeroProduct')).toBeTruthy()
    expect(screen.queryByText('equationSolved')).toBeNull()
    expect(optionButtons()).toHaveLength(3)
  })

  it('checks every solution in its own box', () => {
    const { container } = renderWith(played([factor, split, plus2, plus3]), false, quadratic)

    expect(screen.getByText('equationSolved')).toBeTruthy()
    expect(screen.getAllByText('equationCheckTitle')).toHaveLength(1)
    expect(container.querySelectorAll('div.flex-col.gap-1.rounded-xl')).toHaveLength(2)
    expect(screen.getByText('equationCheckHolds')).toBeTruthy()
    expect(optionButtons()).toHaveLength(0)
  })
})
