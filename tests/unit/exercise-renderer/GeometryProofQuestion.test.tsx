// @vitest-environment jsdom
/**
 * A geometry drawing with goals as a question: the student writes the proof
 * a step at a time, each checked as it is added, and tapping the drawing
 * fills the box they are on.
 */
import React from 'react'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import enMessages from '../../../src/i18n/en.json'
import type { ExerciseBlockGroup } from '@/infra/types/exercise'
import type { GeometryRef } from '@/infra/utils/graphics/geometry-refs'
import { ExerciseRenderer } from '@/ui/web/exerciserenderer/ExerciseRenderer'
import { GeometryProofQuestion } from '@/ui/web/exerciserenderer/questions/GeometryProofQuestion'
import type { UserAnswer } from '@/ui/web/exerciserenderer/types'
import { I18nProvider } from '@/ui/web/providers/I18n'
import { ISOSCELES_PROOF, geometryProofBlock } from './fixtures/geometryProofBlocks'

// JSXGraph does not run in jsdom: the drawing is a stub that exposes its props.
type DrawingProps = {
  highlight?: readonly GeometryRef[]
  onPick?: (ref: GeometryRef | null) => void
}
const drawing = vi.hoisted(() => ({ props: null as DrawingProps | null }))
vi.mock('@/ui/web/exerciserenderer/blocks/GeometryRenderer', () => ({
  GeometryRenderer: (props: DrawingProps) => {
    drawing.props = props
    return <div data-testid="drawing" />
  },
}))

beforeAll(() => {
  // Radix Select needs these, which jsdom lacks.
  Element.prototype.hasPointerCapture ??= () => false
  Element.prototype.scrollIntoView ??= () => {}
})
afterEach(() => {
  cleanup()
  drawing.props = null
})

const messages = enMessages.courses as unknown as Record<string, unknown>
const t = (key: string): string => {
  const value = key
    .split('.')
    .reduce<unknown>((node, part) => (node as Record<string, unknown>)?.[part], messages)
  return typeof value === 'string' ? value : key
}

function renderProof(answer: UserAnswer = { type: 'geometryProof', steps: [] }) {
  const onChange = vi.fn()
  const onWrongStep = vi.fn()
  render(
    <I18nProvider locale="en" messages={enMessages}>
      <GeometryProofQuestion
        question={geometryProofBlock()}
        answer={answer}
        onChange={onChange}
        onWrongStep={onWrongStep}
        disabled={false}
        t={t}
      />
    </I18nProvider>,
  )
  return { onChange, onWrongStep }
}

const boxes = () => screen.getAllByLabelText(/^Points \d$/) as HTMLInputElement[]
const typeClaim = (...texts: string[]) =>
  texts.forEach((text, i) => fireEvent.change(boxes()[i]!, { target: { value: text } }))
const addButton = () => screen.getByRole('button', { name: 'Add step' })

describe('GeometryProofQuestion', () => {
  it('shows the goal, the givens and an empty proof, starting in hard mode', () => {
    renderProof()
    expect(screen.getByText('GE = GF')).toBeTruthy()
    expect(screen.getByText('AD ⊥ BC')).toBeTruthy()
    expect(screen.getByText(enMessages.courses.geometryProof.emptyProof)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'You choose' }).getAttribute('aria-pressed')).toBe(
      'true',
    )
    expect(screen.getByLabelText('Choose a reason')).toBeTruthy()
  })

  it('in hard mode waits for a reason, then adds the step with it', () => {
    const { onChange } = renderProof()
    typeClaim('AG', 'ag')
    expect((addButton() as HTMLButtonElement).disabled).toBe(true)
    fireEvent.keyDown(screen.getByLabelText('Choose a reason'), { key: 'Enter' })
    fireEvent.click(screen.getByRole('option', { name: 'A segment equals itself' }))
    fireEvent.click(addButton())
    expect(onChange).toHaveBeenCalledWith({ type: 'geometryProof', steps: [ISOSCELES_PROOF[0]] })
  })

  it('in easy mode finds the reason itself', () => {
    const { onChange } = renderProof()
    fireEvent.click(screen.getByRole('button', { name: 'Chosen for you' }))
    expect(screen.queryByLabelText('Choose a reason')).toBeNull()
    typeClaim('AG', 'AG')
    fireEvent.click(addButton())
    expect(onChange).toHaveBeenCalledWith({ type: 'geometryProof', steps: [ISOSCELES_PROOF[0]] })
  })

  it('turns down a step that does not follow yet, keeps it for the tutor, and counts a wrong attempt', () => {
    const { onChange, onWrongStep } = renderProof()
    fireEvent.click(screen.getByRole('button', { name: 'Chosen for you' }))
    typeClaim('GE', 'GF')
    fireEvent.click(addButton())
    // No step added; the step turned down is saved with the answer, with no reason in easy mode.
    expect(onChange).toHaveBeenCalledWith({
      type: 'geometryProof',
      steps: [],
      rejected: { claim: { kind: 'segment_eq', a: ['G', 'E'], b: ['G', 'F'] }, reason: null },
    })
    expect(onWrongStep).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status').textContent).toContain(
      enMessages.courses.geometryProof.notJustified,
    )
  })

  it('turns down a repeated step without counting it wrong', () => {
    const { onWrongStep } = renderProof({ type: 'geometryProof', steps: [ISOSCELES_PROOF[0]!] })
    fireEvent.click(screen.getByRole('button', { name: 'Chosen for you' }))
    typeClaim('AG', 'AG')
    fireEvent.click(addButton())
    expect(screen.getByRole('status').textContent).toContain(
      enMessages.courses.geometryProof.alreadyProved,
    )
    expect(onWrongStep).not.toHaveBeenCalled()
  })

  it('fills the box the student is on with a part tapped in the drawing', () => {
    renderProof()
    act(() => drawing.props?.onPick?.({ kind: 'segment', points: ['A', 'G'] }))
    expect(boxes()[0]!.value).toBe('AG')
    act(() => drawing.props?.onPick?.({ kind: 'angle', points: ['E', 'A', 'G'] }))
    expect(boxes()[1]!.value).toBe('') // an angle doesn't fit a segment box
    act(() => drawing.props?.onPick?.({ kind: 'segment', points: ['A', 'G'] }))
    expect(boxes()[1]!.value).toBe('AG')
    expect(drawing.props?.highlight).toEqual([
      { kind: 'segment', points: ['A', 'G'] },
      { kind: 'segment', points: ['A', 'G'] },
    ])
  })

  it('lists the steps with their reasons, and removes the last one', () => {
    const { onChange } = renderProof({ type: 'geometryProof', steps: ISOSCELES_PROOF.slice(0, 2) })
    const rows = within(screen.getByRole('table')).getAllByRole('row')
    expect(rows[2]!.textContent).toContain('△EAG ≅ △FAG')
    expect(rows[2]!.textContent).toContain('Congruence: SAS (side-angle-side)')
    fireEvent.click(screen.getByRole('button', { name: 'Remove the last step' }))
    expect(onChange).toHaveBeenCalledWith({ type: 'geometryProof', steps: [ISOSCELES_PROOF[0]] })
  })

  it('closes the proof once every goal is proved', () => {
    renderProof({ type: 'geometryProof', steps: [...ISOSCELES_PROOF] })
    // The goal turns green; the last step says the same thing in the table.
    const goal = screen.getAllByText('GE = GF').find((el) => el.closest('ul'))
    expect(goal?.className).toContain('text-success')
    expect(screen.queryByRole('button', { name: 'Add step' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Remove the last step' })).toBeNull()
  })
})

describe('in an exercise', () => {
  it('renders a drawing with goals as a labelled question with no Check button', () => {
    const groups: ExerciseBlockGroup[] = [{ sectionIndex: 0, blocks: [geometryProofBlock()] }]
    render(
      <I18nProvider locale="en" messages={enMessages}>
        <ExerciseRenderer groups={groups} lessonId="lesson-1" exerciseId="ex-proof" />
      </I18nProvider>,
    )
    expect(screen.getByText('GE = GF')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Add step' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: enMessages.courses.checkAnswer })).toBeNull()
  })
})
