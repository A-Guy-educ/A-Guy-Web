// @vitest-environment jsdom
/**
 * A dynamic equation block through the full ExerciseRenderer: a detour gets a
 * note and a 'wrong' attempt, isolating x grades the question correct, and the
 * chosen operations survive a remount (the saved exercise state). The
 * student's independence level is read from and saved to user-stats, and the
 * next exercise starts at the level the last one reached.
 */
import '@testing-library/jest-dom'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import enMessages from '../../../src/i18n/en.json'
import { I18nProvider } from '@/ui/web/providers/I18n'
import { ExerciseRenderer } from '@/ui/web/exerciserenderer/ExerciseRenderer'
import { REWRITE_LABEL_KEYS } from '@/ui/web/exerciserenderer/questions/EquationQuestion/equationLabels'
import { independenceLevelEndpoint } from '@/client/hooks/useIndependenceLevel'
import type { ExerciseBlockGroup, QuestionEquationBlock } from '@/infra/types/exercise'
import { equationLatex, operationLatex } from '@/infra/math/equation/equation_latex'
import { generateOptions } from '@/infra/math/equation/equation_options'
import {
  activeIndex,
  applyMoves,
  getUnhelpfulReason,
  isHelpful,
} from '@/infra/math/equation/equation_solver'
import { dynamicEquationOf } from '@/infra/math/equation/equation_source'
import { applyMove } from '@/infra/math/equation/equation_split'
import type { Equation, EquationOperation } from '@/infra/math/equation/equation_types'

const base: QuestionEquationBlock = {
  id: 'eq-1',
  type: 'question_equation',
  mode: 'dynamic',
  prompt: { type: 'rich_text', format: 'md-math-v1', value: '', mediaIds: [] },
  equation: { left: '2x + 3', right: 'x + 8' },
  steps: [],
}
const BLOCKS: Array<[string, QuestionEquationBlock, number]> = [
  ['a typed equation', { ...base, source: '2x + 3 - x = 5 + 4' }, 1],
  ['legacy coefficients', { ...base, linear: { a: 2, b: 3, c: 1, d: 8 } }, 1],
  ['a quadratic', { ...base, source: 'x^2 - 5x + 6 = 0' }, 2],
]
const courses = enMessages.courses as Record<string, string>

const EQUATION_LEVEL_ENDPOINT = independenceLevelEndpoint('equation')

/** What GET /api/stats/independence-level?kind=equation answers: a signed-in student by default. */
let savedLevel: { status: number; body: unknown } = { status: 200, body: { level: null } }
const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
  if (String(input) === EQUATION_LEVEL_ENDPOINT && !init?.method) {
    return Promise.resolve(new Response(JSON.stringify(savedLevel.body), savedLevel))
  }
  return Promise.resolve(new Response('{}'))
})

function renderExercise(block: QuestionEquationBlock, exerciseId = 'ex-1') {
  const groups: ExerciseBlockGroup[] = [
    { sectionIndex: null, blocks: [block] as ExerciseBlockGroup['blocks'] },
  ]
  return render(
    <I18nProvider locale="en" messages={enMessages}>
      <ExerciseRenderer groups={groups} lessonId="lesson-1" exerciseId={exerciseId} />
    </I18nProvider>,
  )
}

function click(operation: EquationOperation) {
  const latex = operationLatex(operation)
  const textKey = REWRITE_LABEL_KEYS[operation.kind]
  const button = [...document.querySelectorAll('button')].find((b) =>
    latex === null
      ? !!textKey && b.textContent === courses[textKey]
      : b.querySelector('annotation')?.textContent === latex,
  )
  if (!button) throw new Error(`No option button for ${latex ?? operation.kind}`)
  fireEvent.click(button)
}

/** Pick a move; at levels 2 and 3, also write the line it leads to and check it. */
function play(before: Equation, operation: EquationOperation) {
  click(operation)
  const right = screen.queryByLabelText(courses.equationRightSide)
  if (!right) return
  const line = equationLatex(applyMove(before, operation)![0])
  const left = screen.queryByLabelText(courses.equationLeftSide)
  if (left) fireEvent.change(left, { target: { value: line.left } })
  fireEvent.change(right, { target: { value: line.right } })
  fireEvent.click(screen.getByRole('button', { name: courses.equationCheckLine }))
}

/** Notebook lines a helpful move led to (the "moved up" note is green too, but not a line). */
const helpfulLines = () => document.querySelectorAll('div[dir="ltr"][class*="bg-success/10"]')

const activeLevel = () =>
  screen
    .getAllByRole('button')
    .find((b) => b.getAttribute('aria-pressed') === 'true')
    ?.textContent?.charAt(0)

function wrongReports() {
  return fetchMock.mock.calls.filter(([, init]) => String(init?.body).includes('"event":"wrong"'))
    .length
}

const levelSaves = () =>
  fetchMock.mock.calls
    .filter(([input, init]) => String(input) === EQUATION_LEVEL_ENDPOINT && init?.method === 'PUT')
    .map(([, init]) => JSON.parse(String(init?.body)))

beforeEach(() => {
  localStorage.clear()
  fetchMock.mockClear()
  savedLevel = { status: 200, body: { level: null } }
  vi.stubGlobal('fetch', fetchMock)
  // A new sign-in: the level is not carried over from the previous test's student.
  window.dispatchEvent(new Event('auth:changed'))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe.each(BLOCKS)('dynamic equation in ExerciseRenderer (%s)', (_name, block, solutions) => {
  const start = dynamicEquationOf(block)!

  it(
    'solves with one detour, grades correct, and restores after a reload',
    { timeout: 30_000 },
    async () => {
      const { unmount } = renderExercise(block)
      const played: EquationOperation[] = []
      /** The alternative being solved, as the component replays it. */
      const active = (): Equation => {
        const state = applyMoves(start, played)!
        return state[activeIndex(state)]
      }
      /** The options the student sees now, as the component seeds them. */
      const options = () => generateOptions(active(), `${block.id}:0:${played.length}`)

      const detour = options().find((op) => !isHelpful(active(), op))!
      const reason = getUnhelpfulReason(active(), detour)
      play(active(), detour)
      played.push(detour)

      const noteKey = {
        variable: 'equationNoteVariable',
        number: 'equationNoteNumber',
        divide: 'equationNoteDivide',
        clear: 'equationNoteClear',
        brackets: 'equationNoteBrackets',
        fraction: 'equationNoteFraction',
      }[reason]
      expect(screen.getByText(courses[noteKey])).toBeInTheDocument()
      expect(wrongReports()).toBe(1)

      // Two clean steps move the student up a level; later lines are typed.
      for (let turn = 0; turn < 8 && !screen.queryByText(courses.equationSolved); turn++) {
        const helpful = options().find((op) => isHelpful(active(), op))!
        play(active(), helpful)
        played.push(helpful)
      }

      expect(screen.getByText(courses.equationSolved)).toBeInTheDocument()
      expect(screen.getAllByText(courses.equationCheckTitle)).toHaveLength(1)
      // One substitution-check box per solution.
      expect(document.querySelectorAll('div.flex-col.gap-1.rounded-xl')).toHaveLength(solutions)
      expect(screen.getByText(courses.equationCheckHolds)).toBeInTheDocument()
      expect(screen.queryByText(courses[noteKey])).not.toBeInTheDocument()
      expect(helpfulLines()).toHaveLength(played.length - 1)
      expect((await screen.findAllByText(courses.correct)).length).toBeGreaterThan(0)
      expect(wrongReports()).toBe(1)
      // Clean steps after the detour moved the student up, and the level reached was saved.
      const reached = Number(activeLevel())
      expect(reached).toBeGreaterThan(1)
      expect(levelSaves().at(-1)).toEqual({ level: reached })

      unmount()
      renderExercise(block)

      expect(screen.getByText(courses.equationSolved)).toBeInTheDocument()
      expect(helpfulLines()).toHaveLength(played.length - 1)
    },
  )
})

describe('independence level across exercises', { timeout: 20_000 }, () => {
  const linear = { ...base, linear: { a: 2, b: 3, c: 1, d: 8 } }

  it("starts at the student's saved level", async () => {
    savedLevel = { status: 200, body: { level: 3 } }
    renderExercise(linear)

    await waitFor(() => expect(activeLevel()).toBe('3'))
  })

  it('saves a level change and starts the next exercise there', async () => {
    const { unmount } = renderExercise(linear)
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(EQUATION_LEVEL_ENDPOINT, expect.anything()),
    )
    await act(async () => {})

    fireEvent.click(screen.getByRole('button', { name: /Both sides/ }))

    expect(levelSaves()).toEqual([{ level: 3 }])
    unmount()
    renderExercise({ ...linear, id: 'eq-2' }, 'ex-2')
    expect(activeLevel()).toBe('3')
  })

  it('keeps the level in memory for a signed-out student', async () => {
    savedLevel = { status: 401, body: { error: 'Unauthorized' } }
    const { unmount } = renderExercise(linear)
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(EQUATION_LEVEL_ENDPOINT, expect.anything()),
    )
    await act(async () => {})

    fireEvent.click(screen.getByRole('button', { name: /One side/ }))

    expect(levelSaves()).toEqual([])
    unmount()
    renderExercise({ ...linear, id: 'eq-2' }, 'ex-2')
    expect(activeLevel()).toBe('2')
  })
})
