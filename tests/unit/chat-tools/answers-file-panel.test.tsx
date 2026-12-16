// @vitest-environment jsdom

/**
 * AnswersFilePanel: the "final answers" chat tool for lessons whose answers
 * live in an uploaded markdown file (lesson.answersFile) instead of exercise
 * blocks — PDF-only practice lessons.
 */
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/ui/web/providers/I18n', () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => 'he',
}))

import { AnswersFilePanel } from '@/ui/web/chat-tools/AnswersFilePanel'

const MARKDOWN = ['## 1', '- **א.** חילוק', '- **ב.** $x=4$', '', '## 2', '- סוגרים', ''].join('\n')

const file = {
  id: 'md1',
  filename: 'answers.md',
  url: '/api/media/file/answers.md',
  updatedAt: '2026-12-03T10:00:00.000Z',
}

describe('AnswersFilePanel', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    cleanup()
    fetchMock.mockReset()
    vi.unstubAllGlobals()
  })

  it('renders the exercise headings and part answers from the markdown file', async () => {
    fetchMock.mockResolvedValue(new Response(MARKDOWN, { status: 200 }))

    render(<AnswersFilePanel file={file} />)

    expect(await screen.findByRole('heading', { name: '1' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: '2' })).toBeTruthy()
    expect(screen.getByText('חילוק')).toBeTruthy()
    expect(screen.getByText('סוגרים')).toBeTruthy()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  it('busts the browser cache when the file is replaced (updatedAt changes)', async () => {
    fetchMock.mockResolvedValue(new Response(MARKDOWN, { status: 200 }))

    render(<AnswersFilePanel file={file} />)

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    expect(fetchMock.mock.calls[0][0]).toBe(
      '/api/media/file/answers.md?v=2026-12-03T10%3A00%3A00.000Z',
    )
  })

  it('shows a loading state until the file arrives', () => {
    fetchMock.mockReturnValue(new Promise(() => {}))

    render(<AnswersFilePanel file={file} />)

    expect(screen.getByText('answersLoading')).toBeTruthy()
  })

  it('shows an error when the file cannot be loaded', async () => {
    fetchMock.mockResolvedValue(new Response('missing', { status: 404 }))

    render(<AnswersFilePanel file={file} />)

    expect(await screen.findByText('answersLoadError')).toBeTruthy()
  })
})
