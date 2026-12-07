// @vitest-environment jsdom
/**
 * The algebra independence level through the full ExerciseRenderer: read from
 * and saved to user-stats as its own kind, apart from the equation level, so
 * the next exercise starts where the last one left off. A signed-out student
 * keeps it in memory.
 */
import '@testing-library/jest-dom'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import enMessages from '../../../src/i18n/en.json'
import { I18nProvider } from '@/ui/web/providers/I18n'
import { ExerciseRenderer } from '@/ui/web/exerciserenderer/ExerciseRenderer'
import { independenceLevelEndpoint } from '@/client/hooks/useIndependenceLevel'
import type {
  ExerciseBlockGroup,
  QuestionAlgebraBlock,
  QuestionEquationBlock,
} from '@/infra/types/exercise'

const ALGEBRA = independenceLevelEndpoint('algebra')
const EQUATION = independenceLevelEndpoint('equation')
const courses = enMessages.courses as Record<string, string>

const prompt = { type: 'rich_text', format: 'md-math-v1', value: '', mediaIds: [] } as const
const algebra: QuestionAlgebraBlock = {
  id: 'al-1',
  type: 'question_algebra',
  prompt,
  technique: 'order',
  source: '3 + 4 \\times 2 - 5',
}
const equation: QuestionEquationBlock = {
  id: 'eq-1',
  type: 'question_equation',
  mode: 'dynamic',
  prompt,
  equation: { left: '2x + 3', right: 'x + 8' },
  linear: { a: 2, b: 3, c: 1, d: 8 },
  steps: [],
}

/** What GET answers per endpoint: a signed-in student with no level by default. */
let saved: Record<string, { status: number; body: unknown }> = {}
const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
  const answer = saved[String(input)] ?? { status: 200, body: { level: null } }
  if (String(input).startsWith('/api/stats/independence-level') && !init?.method) {
    return Promise.resolve(new Response(JSON.stringify(answer.body), answer))
  }
  return Promise.resolve(new Response('{}'))
})

function renderExercise(blocks: ExerciseBlockGroup['blocks'], exerciseId = 'ex-1') {
  const groups: ExerciseBlockGroup[] = [{ sectionIndex: null, blocks }]
  return render(
    <I18nProvider locale="en" messages={enMessages}>
      <ExerciseRenderer groups={groups} lessonId="lesson-1" exerciseId={exerciseId} />
    </I18nProvider>,
  )
}

/** The pressed level of every level bar on the page, in page order. */
const activeLevels = () =>
  screen
    .getAllByRole('button')
    .filter((b) => b.getAttribute('aria-pressed') === 'true')
    .map((b) => b.textContent?.charAt(0))

const levelSaves = (endpoint: string) =>
  fetchMock.mock.calls
    .filter(([input, init]) => String(input) === endpoint && init?.method === 'PUT')
    .map(([, init]) => JSON.parse(String(init?.body)))

const loaded = async (endpoint: string) => {
  await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(endpoint, expect.anything()))
  await act(async () => {})
}

beforeEach(() => {
  localStorage.clear()
  fetchMock.mockClear()
  saved = {}
  vi.stubGlobal('fetch', fetchMock)
  // A new sign-in: the level is not carried over from the previous test's student.
  window.dispatchEvent(new Event('auth:changed'))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('algebra independence level', { timeout: 20_000 }, () => {
  it("starts at the student's saved algebra level, apart from the equation level", async () => {
    saved = {
      [EQUATION]: { status: 200, body: { level: 4 } },
      [ALGEBRA]: { status: 200, body: { level: 2 } },
    }
    renderExercise([equation, algebra] as ExerciseBlockGroup['blocks'])

    await waitFor(() => expect(activeLevels()).toEqual(['4', '2']))
  })

  it('saves a change as the algebra level only and starts the next exercise there', async () => {
    const { unmount } = renderExercise([algebra] as ExerciseBlockGroup['blocks'])
    await loaded(ALGEBRA)

    fireEvent.click(screen.getByRole('button', { name: new RegExp(courses.algebraLevel3) }))

    expect(levelSaves(ALGEBRA)).toEqual([{ level: 3 }])
    expect(levelSaves(EQUATION)).toEqual([])
    expect(fetchMock).not.toHaveBeenCalledWith(EQUATION, expect.anything())
    unmount()
    renderExercise([{ ...algebra, id: 'al-2' }] as ExerciseBlockGroup['blocks'], 'ex-2')
    expect(activeLevels()).toEqual(['3'])
  })

  it('keeps the level in memory for a signed-out student', async () => {
    saved = { [ALGEBRA]: { status: 401, body: { error: 'Unauthorized' } } }
    const { unmount } = renderExercise([algebra] as ExerciseBlockGroup['blocks'])
    await loaded(ALGEBRA)

    fireEvent.click(screen.getByRole('button', { name: new RegExp(courses.algebraLevel2) }))

    expect(levelSaves(ALGEBRA)).toEqual([])
    unmount()
    renderExercise([{ ...algebra, id: 'al-2' }] as ExerciseBlockGroup['blocks'], 'ex-2')
    expect(activeLevels()).toEqual(['2'])
  })
})
