// @vitest-environment jsdom
/**
 * Number line questions: typing the boxes, placing, moving and removing
 * numbers on the real line (pointer events on a stubbed layout), grading in
 * the browser, the locked line, the attempt it records, and the AI text.
 */
import React, { useState } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import enMessages from '../../../src/i18n/en.json'
import { formatExerciseContextMessage } from '@/infra/llm/exercise-context'
import { buildSupportUserPrompt } from '@/infra/llm/services/support-generation-prompt-builder'
import type { ExerciseBlockGroup } from '@/infra/types/exercise'
import { ExerciseRenderer } from '@/ui/web/exerciserenderer/ExerciseRenderer'
import { NumberLineQuestion } from '@/ui/web/exerciserenderer/questions/NumberLineQuestion'
import type { CheckResult, NumberLineBlock, UserAnswer } from '@/ui/web/exerciserenderer/types'
import {
  checkQuestionAnswer,
  getInitialAnswer,
  type AnswerErrorMessages,
} from '@/ui/web/exerciserenderer/utils/answerChecking'
import {
  formatNumberLineAnswer,
  readNumberLineAnswer,
} from '@/ui/web/exerciserenderer/utils/numberLineAnswer'
import { isClientGradedSubmission } from '@/ui/web/exerciserenderer/utils/questionAttemptReporter'
import { I18nProvider } from '@/ui/web/providers/I18n'
import { numberLineBlock, numberLinePicture } from './fixtures/numberLineBlocks'

vi.mock('@/ui/web/exerciserenderer/blocks/RichTextRenderer', () => ({
  RichTextRenderer: ({ block }: { block: { value: string } }) => <div>{block.value}</div>,
}))

// The line is 400px wide from x = 0, so 1px is 1/400 of the 0..1 line.
const WIDTH = 400
const rect = { left: 0, top: 0, right: WIDTH, bottom: 112, width: WIDTH, height: 112, x: 0, y: 0 }
const realRect = Element.prototype.getBoundingClientRect
beforeAll(() => {
  Element.prototype.getBoundingClientRect = () => ({ ...rect, toJSON: () => rect }) as DOMRect
  // jsdom has no PointerEvent; a MouseEvent carries clientX the same way.
  if (!('PointerEvent' in window)) {
    Object.assign(window, { PointerEvent: class extends MouseEvent {} })
  }
})
afterAll(() => {
  Element.prototype.getBoundingClientRect = realRect
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const t = (key: string) => key
const messages = new Proxy({} as AnswerErrorMessages, { get: (_, key) => String(key) })

let latest: UserAnswer = getInitialAnswer(numberLineBlock())

interface HarnessProps {
  block: NumberLineBlock
  checkResult?: CheckResult | null
  disabled?: boolean
}

function Harness({ block, checkResult = null, disabled = false }: HarnessProps) {
  const [answer, setAnswer] = useState<UserAnswer>(latest)
  const onChange = (next: UserAnswer) => {
    latest = next
    setAnswer(next)
  }
  return (
    <NumberLineQuestion
      question={block}
      answer={answer}
      onChange={onChange}
      disabled={disabled}
      checkResult={checkResult}
      t={t}
    />
  )
}

const play = (
  block: NumberLineBlock,
  start: UserAnswer = getInitialAnswer(block),
  props: Omit<HarnessProps, 'block'> = {},
) => {
  latest = start
  render(<Harness block={block} {...props} />)
}
const saved = () => readNumberLineAnswer(latest, 2, 1)
const press = (from: number, to = from) => {
  const line = screen.getByTestId('number-line-press')
  fireEvent.pointerDown(line, { clientX: from, pointerId: 1 })
  if (to !== from) fireEvent.pointerMove(line, { clientX: to, pointerId: 1 })
  fireEvent.pointerUp(line, { clientX: to, pointerId: 1 })
}
/** The boxes are labelled by key in the harness, and "Blank 1", "Blank 2" with real strings. */
const type = (box: number, value: string, label: string | RegExp = 'blankLabel') =>
  fireEvent.change(screen.getAllByLabelText(label)[box], { target: { value } })

describe('number line questions', () => {
  it('fills the boxes, places 1/3 between its ticks, and grades it', async () => {
    const block = numberLineBlock()
    play(block)
    expect(screen.getByText('numberLinePlace')).toBeTruthy()
    type(0, '1/4')
    type(1, '0.75')
    press(133) // 0.3325, between 1/4 and 1/2
    expect(saved()).toEqual({ values: ['1/4', '0.75'], marks: [0.3325] })
    expect(screen.getByText('numberLineAdjust')).toBeTruthy()
    expect((await checkQuestionAnswer(block, latest, messages)).isCorrect).toBe(true)
  })

  it('lands near a tick on it, drags a number, and removes it with a tap', () => {
    play(numberLineBlock())
    press(196) // within 10px of 1/2
    expect(saved().marks).toEqual([0.5])
    press(200, 140) // drag it to 0.35
    expect(saved().marks).toEqual([0.35])
    press(140) // a tap on it removes it
    expect(saved().marks).toEqual([null])
    expect(screen.getByText('numberLinePlace')).toBeTruthy()
  })

  it('after Check marks each box and number, right or wrong', async () => {
    const block = numberLineBlock()
    const answer: UserAnswer = { type: 'numberLine', values: ['1/4', '2/3'], marks: [0.6] }
    const result = await checkQuestionAnswer(block, answer, messages)
    expect(result).toEqual({ isCorrect: false, message: '1/3' })
    play(block, answer, { checkResult: result })
    const [first, second] = screen.getAllByLabelText('blankLabel')
    expect(first.className).toContain('border-success')
    expect(second.className).toContain('border-destructive')
    expect(screen.getByTestId('number-line-point').dataset.result).toBe('wrong')
  })

  it('locks once right', () => {
    play(
      numberLineBlock(),
      { type: 'numberLine', values: ['1/4', '3/4'], marks: [0.3] },
      { disabled: true, checkResult: { isCorrect: true } },
    )
    expect(screen.queryByTestId('number-line-press')).toBeNull()
    expect(screen.queryByText('numberLineAdjust')).toBeNull()
    expect((screen.getAllByLabelText('blankLabel')[0] as HTMLInputElement).readOnly).toBe(true)
  })

  it('reads saved answers safely and prints them for the tutor', async () => {
    const block = numberLineBlock()
    const odd = { type: 'numberLine', values: ['1/4', 5], marks: ['x'] } as unknown as UserAnswer
    expect(readNumberLineAnswer(odd, 2, 1)).toEqual({ values: ['1/4', ''], marks: [null] })
    expect(readNumberLineAnswer({ type: 'points', points: [] }, 2, 1)).toEqual({
      values: ['', ''],
      marks: [null],
    })
    expect(formatNumberLineAnswer(block, odd)).toBe('boxes: (1) 1/4, (2) ?; placed: 1/3 at ?')
    const empty = await checkQuestionAnswer(block, getInitialAnswer(block), messages)
    expect(empty.message).toBe('enterAnAnswer')
  })

  it('records an attempt once a box has text or a number is placed', () => {
    const block = numberLineBlock()
    const answer = (values: string[], marks: Array<number | null>): UserAnswer => ({
      type: 'numberLine',
      values,
      marks,
    })
    expect(isClientGradedSubmission(block, getInitialAnswer(block))).toBe(false)
    expect(isClientGradedSubmission(block, answer([' ', ''], [null]))).toBe(false)
    expect(isClientGradedSubmission(block, answer(['', '3/4'], [null]))).toBe(true)
    expect(isClientGradedSubmission(block, answer(['', ''], [0.3]))).toBe(true)
  })
})

describe('the exercise renderer', () => {
  it('asks a number line question, shows a bare number line as a picture, and records the attempt', async () => {
    const fetchMock = vi.fn(async () => new Response('{}'))
    vi.stubGlobal('fetch', fetchMock)
    const groups: ExerciseBlockGroup[] = [
      {
        sectionIndex: null,
        blocks: [numberLineBlock(), numberLinePicture()] as ExerciseBlockGroup['blocks'],
      },
    ]
    const courses = enMessages.courses as Record<string, string>
    render(
      <I18nProvider locale="en" messages={enMessages}>
        <ExerciseRenderer groups={groups} lessonId="lesson-1" exerciseId="ex-line" />
      </I18nProvider>,
    )
    // Both lines are drawn; only the question takes presses and has a Check button.
    expect(screen.getAllByText('Fill in the missing numbers', { exact: false })).toHaveLength(2)
    expect(screen.getAllByTestId('number-line-press')).toHaveLength(1)
    expect(screen.getAllByText(courses.checkAnswer)).toHaveLength(1)
    type(0, '1/4', /^Blank \d$/)
    type(1, '3/4', /^Blank \d$/)
    press(120)
    await act(async () => fireEvent.click(screen.getByText(courses.checkAnswer)))
    expect(screen.getAllByText(courses.correct).length).toBeGreaterThan(0)
    // A right answer locks the line.
    expect(screen.queryByTestId('number-line-press')).toBeNull()
    const attempts = fetchMock.mock.calls.filter(
      ([input]) => String(input) === '/api/attempts',
    ) as unknown as Array<[string, RequestInit]>
    expect(attempts.map(([, init]) => JSON.parse(String(init.body)).event)).toEqual(['correct'])
  })
})

describe('the AI text', () => {
  it('tells the tutor the task without the answers, and the hint writer everything', () => {
    const block = numberLineBlock()
    const context = formatExerciseContextMessage('Line', [
      block as unknown as { id: string; type: string },
    ])
    expect(context).toContain(
      '[Question: Number line] Fill in the missing numbers and place $\\frac{1}{3}$ on the line. | From 0 to 1 | Boxes to fill: 2 | Numbers to place: 1/3',
    )
    expect(context).not.toContain('1/4')
    expect(buildSupportUserPrompt({ block, targetFields: ['hints'] })).toContain(
      'boxes under 1/4, 3/4. The student places 1/3 (between 1/4 and 1/2).',
    )
    const picture = numberLinePicture() as unknown as { id: string; type: string }
    expect(formatExerciseContextMessage('Picture', [picture])).toContain('| From 0 to 1')
  })
})
