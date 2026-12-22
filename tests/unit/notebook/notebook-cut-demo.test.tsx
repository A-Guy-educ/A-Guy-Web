// @vitest-environment jsdom
/**
 * NotebookCutDemo — the "how to copy an exercise to the notebook" popup:
 * opens on its own, "got it" closes it for this lesson, "don't show again"
 * turns it off for this student only.
 */

import '@testing-library/jest-dom'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import enMessages from '../../../src/i18n/en.json'
import {
  NOTEBOOK_CUT_DEMO_OFF_KEY_PREFIX,
  type NotebookCutDemoKind,
} from '@/client/state/localStorage/notebookCutDemo'
import { USER_SCOPED_KEY_PREFIXES } from '@/client/state/localStorage/userScopedStorage'

vi.mock('@/ui/web/notebook/CutDemo/MediaCutAnimation', () => ({
  MediaCutAnimation: () => <div data-testid="media-animation" />,
}))
vi.mock('@/ui/web/notebook/CutDemo/ScrollCopyAnimation', () => ({
  ScrollCopyAnimation: () => <div data-testid="scroll-animation" />,
}))

const copy = enMessages.courses.lessonNotebook.cutDemo

/**
 * Fresh modules per test, so one test's "got it" doesn't leak into the next.
 * The provider is imported alongside, or the component would read another
 * copy of the I18n context.
 */
async function renderDemo(
  kind: NotebookCutDemoKind,
  { touchDevice = false, scopeKey = 'lesson:a' }: { touchDevice?: boolean; scopeKey?: string } = {},
) {
  const { NotebookCutDemo } = await import('@/ui/web/notebook/CutDemo/NotebookCutDemo')
  const { I18nProvider } = await import('@/ui/web/providers/I18n')
  const demo = (key: string) => (
    <I18nProvider locale="en" messages={enMessages}>
      <NotebookCutDemo kind={kind} scopeKey={key} touchDevice={touchDevice} />
    </I18nProvider>
  )
  const waitForOpen = () =>
    act(() => {
      vi.advanceTimersByTime(1000)
    })

  const view = render(demo(scopeKey))
  waitForOpen()
  /** Another lesson in the same pane, as a client-side navigation leaves it mounted. */
  const openLesson = (key: string) => {
    view.rerender(demo(key))
    waitForOpen()
  }
  return { openLesson }
}

beforeEach(() => {
  vi.resetModules()
  vi.useFakeTimers()
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('NotebookCutDemo', () => {
  it('opens with the drag-to-cut steps over a PDF', async () => {
    await renderDemo('media')
    expect(screen.getByRole('dialog', { name: copy.title })).toBeInTheDocument()
    expect(screen.getByTestId('media-animation')).toBeInTheDocument()
    expect(screen.getByText(copy.mediaStep1)).toBeInTheDocument()
  })

  it('tells a touchscreen to switch cut mode on first', async () => {
    await renderDemo('media', { touchDevice: true })
    expect(screen.getByText(copy.mediaStep1Touch)).toBeInTheDocument()
  })

  it('shows the copy-button steps on the Scroll worksheet', async () => {
    await renderDemo('scroll')
    expect(screen.getByTestId('scroll-animation')).toBeInTheDocument()
    expect(screen.getByText(copy.scrollStep1)).toBeInTheDocument()
  })

  it('"got it" closes it for this lesson without turning it off', async () => {
    await renderDemo('media')
    fireEvent.click(screen.getByRole('button', { name: copy.gotIt }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(localStorage.getItem(`${NOTEBOOK_CUT_DEMO_OFF_KEY_PREFIX}media`)).toBeNull()

    // Back in the same lesson without a reload: same module.
    cleanup()
    await renderDemo('media')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    cleanup()
    await renderDemo('media', { scopeKey: 'lesson:b' })
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('comes back when the student moves on to another lesson', async () => {
    const { openLesson } = await renderDemo('scroll')
    fireEvent.click(screen.getByRole('button', { name: copy.gotIt }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    openLesson('lesson:b')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('"don\'t show again" turns off that demo only, for this student', async () => {
    await renderDemo('media')
    fireEvent.click(screen.getByRole('button', { name: copy.dontShowAgain }))
    expect(localStorage.getItem(`${NOTEBOOK_CUT_DEMO_OFF_KEY_PREFIX}media`)).toBe('1')
    expect(USER_SCOPED_KEY_PREFIXES).toContain(NOTEBOOK_CUT_DEMO_OFF_KEY_PREFIX)

    cleanup()
    vi.resetModules()
    await renderDemo('media')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    cleanup()
    await renderDemo('scroll')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
