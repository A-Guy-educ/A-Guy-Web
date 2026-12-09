// @vitest-environment jsdom
/**
 * A system of two equations (an equation block in system mode): the method
 * choice, pair moves by option, blank and typed line, the one-unknown part in
 * y, grading in the browser, and the attempts and chat summary it produces.
 */
import React, { useState } from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import enMessages from '../../../src/i18n/en.json'
import { independenceLevelEndpoint } from '@/client/hooks/useIndependenceLevel'
import { formatExerciseContextMessage } from '@/infra/llm/exercise-context'
import { operationLatex } from '@/infra/math/equation/equation_latex'
import { generateOptions } from '@/infra/math/equation/equation_options'
import { isHelpful } from '@/infra/math/equation/equation_solver'
import { replaySystem, startSystem, systemStage } from '@/infra/math/system/system_moves'
import { generateSystemOptions } from '@/infra/math/system/system_options'
import { activeEquation } from '@/infra/math/system/system_solver'
import { systemPairOf } from '@/infra/math/system/system_source'
import type { SystemMethod, SystemMove, SystemState } from '@/infra/math/system/system_types'
import type { ExerciseBlockGroup } from '@/infra/types/exercise'
import { ExerciseRenderer } from '@/ui/web/exerciserenderer/ExerciseRenderer'
import { EquationQuestion } from '@/ui/web/exerciserenderer/questions/EquationQuestion'
import { REWRITE_LABEL_KEYS } from '@/ui/web/exerciserenderer/questions/EquationQuestion/equationLabels'
import {
  checkQuestionAnswer,
  getInitialAnswer,
  isAutoGradedAnswer,
  type AnswerErrorMessages,
} from '@/ui/web/exerciserenderer/utils/answerChecking'
import { isClientGradedSubmission } from '@/ui/web/exerciserenderer/utils/questionAttemptReporter'
import { formatSystemAnswer, readSystemAnswer } from '@/ui/web/exerciserenderer/utils/systemAnswer'
import type { QuestionEquationBlock, UserAnswer } from '@/ui/web/exerciserenderer/types'
import { I18nProvider } from '@/ui/web/providers/I18n'

const t = (key: string) => key
const messages = new Proxy({} as AnswerErrorMessages, { get: (_, key) => String(key) })
let latest: UserAnswer = { type: 'system', method: null, moves: [] }

const systemBlock = (settings: Partial<QuestionEquationBlock> = {}): QuestionEquationBlock => ({
  id: 'q1',
  type: 'question_equation',
  prompt: { type: 'rich_text', format: 'md-math-v1', value: '', mediaIds: [] },
  mode: 'system',
  equation: { left: '2x + y', right: '7' },
  steps: [],
  source: '2x + y = 7',
  secondSource: 'x - y = 2',
  autoLevel: false,
  ...settings,
})

function Harness(props: {
  block: QuestionEquationBlock
  onWrongChoice?: () => void
  disabled?: boolean
  start?: UserAnswer
}) {
  const { block, onWrongChoice, disabled, start } = props
  const [answer, setAnswer] = useState<UserAnswer>(start ?? getInitialAnswer(block))
  const onChange = (next: UserAnswer) => {
    latest = next
    setAnswer(next)
  }
  return (
    <EquationQuestion
      question={block}
      answer={answer}
      onChange={onChange}
      onWrongChoice={onWrongChoice}
      disabled={disabled}
      t={t}
    />
  )
}

const play = (
  block: QuestionEquationBlock,
  props: Omit<Parameters<typeof Harness>[0], 'block'> = {},
) => {
  latest = props.start ?? getInitialAnswer(block)
  render(<Harness block={block} {...props} />)
}

const moves = () => readSystemAnswer(latest).moves

function currentState(block: QuestionEquationBlock): SystemState {
  const start = startSystem(systemPairOf(block)!)
  return replaySystem(start, moves()).at(-1) ?? start
}

const NOT_OPTIONS =
  /equationLevel|equationHint|equationUndo|equationReset|equationCheckLine|equationChangeMove|algebraCheck|systemMethod/
const optionButtons = () =>
  screen.getAllByRole('button').filter((b) => !NOT_OPTIONS.test(b.textContent ?? ''))

/** Click a right (or wrong) option for where the solution stands, as the view generated them. */
function choose(block: QuestionEquationBlock, method: SystemMethod, right = true) {
  const state = currentState(block)
  const seed = `${block.id}:0:${moves().length}`
  if (systemStage(state) === 'single') {
    const active = activeEquation(state)!
    const options = generateOptions(active, seed, 3)
    fireEvent.click(optionButtons()[options.findIndex((op) => isHelpful(active, op) === right)])
    return
  }
  const options = generateSystemOptions(state, method, seed, 3)
  fireEvent.click(optionButtons()[options.findIndex((option) => option.correct === right)])
}

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })

afterEach(cleanup)

describe('system of equations', { timeout: 30_000 }, () => {
  it('asks for the method, then solves line by line to the check', async () => {
    const block = systemBlock()
    play(block)
    fireEvent.click(screen.getByText('systemMethodSubstitution'))
    expect(readSystemAnswer(latest).method).toBe('substitution')

    choose(block, 'substitution', false)
    expect(screen.getByText(/^systemNote/)).toBeTruthy()
    expect(moves()).toHaveLength(0)
    expect(optionButtons().some((b) => (b as HTMLButtonElement).disabled)).toBe(true)

    for (let i = 0; i < 12 && !screen.queryByText('systemSolved'); i++) {
      choose(block, 'substitution')
    }
    expect(screen.getByText('systemSolved')).toBeTruthy()
    expect(screen.getByText('systemCheckHolds')).toBeTruthy()
    expect(moves().map((m) => m.kind)).toContain('back')
    expect((await checkQuestionAnswer(block, latest, messages)).isCorrect).toBe(true)
    expect(isAutoGradedAnswer(block, latest)).toBe(true)
  })

  it('reopens the method choice on start over', () => {
    const block = systemBlock()
    play(block)
    fireEvent.click(screen.getByText('systemMethodElimination'))
    choose(block, 'elimination')
    expect(moves()).toHaveLength(1)
    fireEvent.click(screen.getByText('equationReset'))
    expect(latest).toEqual({ type: 'system', method: null, moves: [] })
    expect(screen.getByText('systemChooseMethod')).toBeTruthy()
  })

  it('writes the one-unknown lines in y after eliminating x', () => {
    const block = systemBlock({
      source: '2x + 3y = 12',
      secondSource: '4x - y = 10',
      systemMethod: 'elimination',
    })
    play(block)
    expect(screen.queryByText('systemMethodSubstitution')).toBeNull()
    for (let i = 0; i < 6 && currentState(block).found.y === undefined; i++) {
      choose(block, 'elimination')
    }
    expect(currentState(block).found).toEqual({ y: { n: 2, d: 1 } })
    // KaTeX keeps each side's LaTeX: the solved line reads y = 2, not x = 2.
    // Helpful lines are bold, so their sides are wrapped in \boldsymbol{}.
    const sides = [...document.querySelectorAll('annotation')].map((a) =>
      a.textContent?.replace(/^\\boldsymbol\{(.*)\}$/, '$1'),
    )
    expect(sides).toContain('y')
    expect(sides).not.toContain('x')
  })

  it('at level 2 fills the blank, at level 3 writes the line', () => {
    const block = systemBlock({ systemMethod: 'substitution', startLevel: 2 })
    play(block)
    type('algebraBlankField', '2x + 7')
    fireEvent.click(screen.getByText('algebraCheck'))
    expect(screen.getByText('algebraBlankWrong')).toBeTruthy()
    type('algebraBlankField', '7 - 2x')
    fireEvent.click(screen.getByText('algebraCheck'))
    expect(moves()).toEqual([{ kind: 'isolate', index: 0, letter: 'y' }])

    cleanup()
    play(systemBlock({ systemMethod: 'substitution', startLevel: 3 }))
    type('algebraLineField', 'y = 2x + 7')
    fireEvent.click(screen.getByText('algebraCheck'))
    expect(screen.getByText('algebraLineWrong')).toBeTruthy()
    type('algebraLineField', 'x = y + 2')
    fireEvent.click(screen.getByText('algebraCheck'))
    expect(moves()).toEqual([{ kind: 'isolate', index: 1, letter: 'x' }])
  })

  it('reads saved answers safely and checks them', async () => {
    const block = systemBlock({ systemMethod: 'substitution' })
    const answer = (raw: unknown[]): UserAnswer =>
      ({ type: 'system', method: null, moves: raw }) as UserAnswer
    expect((await checkQuestionAnswer(block, answer([]), messages)).message).toBe('selectAnAnswer')
    const partial = answer([{ kind: 'isolate', index: 0, letter: 'y' }, { kind: 'bogus' }])
    expect(readSystemAnswer(partial).moves).toHaveLength(1)
    expect((await checkQuestionAnswer(block, partial, messages)).isCorrect).toBe(false)
  })

  it('shows an equation answer saved before the mode changed as a fresh system', async () => {
    const block = systemBlock()
    const stale: UserAnswer = { type: 'equation', completedSteps: 2 }
    play(block, { start: stale })
    expect(screen.getByText('systemChooseMethod')).toBeTruthy()
    expect(readSystemAnswer(stale)).toEqual({ method: null, moves: [] })
    expect((await checkQuestionAnswer(block, stale, messages)).message).toBe('invalidAnswerType')
    expect(isAutoGradedAnswer(block, stale)).toBe(false)
  })
})

describe('system mistakes and locking', { timeout: 30_000 }, () => {
  it('calls onWrongChoice for a wrong pick, blank, line and step', () => {
    const onWrongChoice = vi.fn()
    const block = systemBlock({ systemMethod: 'substitution' })
    play(block, { onWrongChoice })
    choose(block, 'substitution', false)
    expect(onWrongChoice).toHaveBeenCalledTimes(1)

    // Reach the one-unknown equation, then keep a move that does not help.
    for (let i = 0; i < 6 && systemStage(currentState(block)) !== 'single'; i++) {
      choose(block, 'substitution')
    }
    expect(onWrongChoice).toHaveBeenCalledTimes(1)
    choose(block, 'substitution', false)
    expect(onWrongChoice).toHaveBeenCalledTimes(2)

    cleanup()
    onWrongChoice.mockClear()
    play(systemBlock({ systemMethod: 'substitution', startLevel: 2 }), { onWrongChoice })
    type('algebraBlankField', '2x + 7')
    fireEvent.click(screen.getByText('algebraCheck'))
    expect(onWrongChoice).toHaveBeenCalledTimes(1)

    cleanup()
    onWrongChoice.mockClear()
    play(systemBlock({ systemMethod: 'substitution', startLevel: 3 }), { onWrongChoice })
    type('algebraLineField', 'y = 2x + 7')
    fireEvent.click(screen.getByText('algebraCheck'))
    expect(onWrongChoice).toHaveBeenCalledTimes(1)
  })

  it('hides the levels and controls once the answer is locked', () => {
    const block = systemBlock()
    const start: UserAnswer = {
      type: 'system',
      method: 'substitution',
      moves: [{ kind: 'isolate', index: 0, letter: 'y' }],
    }
    play(block, { disabled: true, start })
    expect(screen.queryByText('systemChooseMethod')).toBeNull()
    expect(screen.queryByText('equationReset')).toBeNull()
    expect(screen.queryByText('algebraPrompt')).toBeNull()
    expect(screen.queryByText(/^equationLevel/)).toBeNull()
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    // The work so far stays on the page.
    expect(screen.getByText('systemMoveIsolate')).toBeTruthy()
  })
})

describe('system answers in attempts and chat', () => {
  const block = systemBlock()
  const started: UserAnswer = {
    type: 'system',
    method: 'substitution',
    moves: [{ kind: 'isolate', index: 0, letter: 'y' }],
  }

  it('starts empty and records an attempt once a move is made', () => {
    expect(getInitialAnswer(block)).toEqual({ type: 'system', method: null, moves: [] })
    expect(isClientGradedSubmission(block, getInitialAnswer(block))).toBe(false)
    expect(isClientGradedSubmission(block, started)).toBe(true)
  })

  it('summarises the method and lines for the chat', () => {
    expect(formatSystemAnswer(block, started)).toBe('substitution, 1 move: y = -2x + 7')
    expect(formatSystemAnswer(block, getInitialAnswer(block))).toBe('no method yet, 0 moves')
    // An author-set method is named even though the answer does not save it.
    const set = systemBlock({ systemMethod: 'elimination' })
    expect(formatSystemAnswer(set, { type: 'system', method: null, moves: [] })).toBe(
      'elimination, 0 moves',
    )
  })

  it('describes both equations to the AI tutor without the solution', () => {
    const asBlock = (b: QuestionEquationBlock) => b as unknown as { id: string; type: string }
    const context = formatExerciseContextMessage('Systems', [asBlock(block)])
    expect(context).toContain(
      '1. [Question: System of equations]  | 2x + y = 7; x - y = 2 | student picks the method',
    )
    expect(context).not.toMatch(/x = 3|y = 1/)
    const dynamic = systemBlock({ mode: 'dynamic', source: '2x + 3 = 7' })
    expect(formatExerciseContextMessage('Equation', [asBlock(dynamic)])).toContain(
      '[Question: Equation]  | 2x + y = 7 | dynamic steps',
    )
  })
})

describe('system in ExerciseRenderer', { timeout: 30_000 }, () => {
  const courses = enMessages.courses as Record<string, string>
  const levelEndpoint = independenceLevelEndpoint('equation')
  const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
    Promise.resolve(
      new Response(
        String(input) === levelEndpoint && !init?.method ? JSON.stringify({ level: 1 }) : '{}',
      ),
    ),
  )
  const reports = (event: string) =>
    fetchMock.mock.calls.filter(
      ([input, init]) =>
        String(input) === '/api/attempts' && String(init?.body).includes(`"event":"${event}"`),
    ).length

  beforeEach(() => {
    localStorage.clear()
    fetchMock.mockClear()
    vi.stubGlobal('fetch', fetchMock)
    window.dispatchEvent(new Event('auth:changed'))
  })
  afterEach(() => vi.unstubAllGlobals())

  /** Click the option showing this math, or a rewrite by its name. */
  function click(latex: string | null, rewrite?: string) {
    const button = [...document.querySelectorAll('button')].find((b) =>
      latex === null
        ? !!rewrite && b.textContent === courses[rewrite]
        : b.querySelector('annotation')?.textContent === latex,
    )
    if (!button) throw new Error(`No option button for ${latex ?? rewrite}`)
    fireEvent.click(button)
  }

  it("uses the student's equation level and records wrong and correct attempts", async () => {
    const block = systemBlock({ systemMethod: 'substitution' })
    const groups: ExerciseBlockGroup[] = [
      { sectionIndex: null, blocks: [block] as ExerciseBlockGroup['blocks'] },
    ]
    const renderExercise = () =>
      render(
        <I18nProvider locale="en" messages={enMessages}>
          <ExerciseRenderer groups={groups} lessonId="lesson-1" exerciseId="ex-1" />
        </I18nProvider>,
      )
    renderExercise()
    await waitFor(() =>
      expect(fetchMock.mock.calls.some(([input]) => String(input) === levelEndpoint)).toBe(true),
    )

    // The renderer owns the answer, so the test keeps the moves it made.
    const start = startSystem(systemPairOf(block)!)
    const played: SystemMove[] = []
    const state = () => replaySystem(start, played).at(-1) ?? start
    const seed = () => `${block.id}:0:${played.length}`

    const mistake = generateSystemOptions(state(), 'substitution', seed(), 3).find(
      (o) => !o.correct,
    )
    click(mistake!.display)
    expect(reports('wrong')).toBe(1)

    for (let i = 0; i < 12 && systemStage(state()) !== 'done'; i++) {
      const now = state()
      if (systemStage(now) === 'single') {
        const active = activeEquation(now)!
        const op = generateOptions(active, seed(), 3).find((o) => isHelpful(active, o))!
        click(operationLatex(op, now.single!.letter), REWRITE_LABEL_KEYS[op.kind])
        played.push({ kind: 'step', op })
      } else {
        const option = generateSystemOptions(now, 'substitution', seed(), 3).find((o) => o.correct)
        if (!option?.correct) throw new Error('No correct option')
        click(option.display)
        played.push(option.move)
      }
    }

    expect(screen.getByText(courses.systemSolved)).toBeTruthy()
    await waitFor(() => expect(reports('correct')).toBe(1))
    expect(reports('wrong')).toBe(1)

    // The saved exercise state brings the solved system back after a reload.
    cleanup()
    renderExercise()
    expect(screen.getByText(courses.systemSolved)).toBeTruthy()
  })
})
