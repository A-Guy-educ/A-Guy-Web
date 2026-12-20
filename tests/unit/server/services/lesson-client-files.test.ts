/**
 * Lesson PDFs are public by URL, so a guest render of the lesson page must
 * not carry them: no mediaFiles / answersFile, no file URLs or media ids
 * anywhere in the props — in either PDF-preview group. Signed-in renders keep
 * the real files.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockGetLessonPdfPreview = vi.hoisted(() => vi.fn())

vi.mock('@/server/services/lesson-pdf-preview', () => ({
  getLessonPdfPreview: mockGetLessonPdfPreview,
}))

import type { Lesson, Media } from '@/infra/types/content'
import { resolveLessonClientFiles } from '@/server/services/lesson-client-files'

const WORKSHEET: Media = {
  id: 'pdf1media',
  url: 'https://blob.example/media/worksheet.pdf',
  filename: 'worksheet.pdf',
  mimeType: 'application/pdf',
}
const ANSWERS: Media = {
  id: 'ans1media',
  url: '/api/media/file/answers.md',
  filename: 'answers.md',
  mimeType: 'text/markdown',
}
const PREVIEW = { url: '/api/lessons/lesson-1/pdf-preview?v=3f9a1c0d2b7e4a65', totalPages: 13 }
const LESSON = {
  id: 'lesson-1',
  title: 'Fractions',
  contentFiles: ['pdf1media'],
  answersFile: 'ans1media',
} as unknown as Lesson

const resolve = (signedIn: boolean, pdfPreviewGroup: string | null) =>
  resolveLessonClientFiles({
    lesson: LESSON,
    signedIn,
    mediaFiles: [WORKSHEET],
    answersFile: ANSWERS,
    pdfPreviewGroup,
  })

/** Every trace of the lesson's real files a client could use to fetch them. */
const FILE_TRACES = [
  'worksheet.pdf',
  'answers.md',
  'blob.example',
  '/api/media/',
  'pdf1media',
  'ans1media',
]

function expectNoFileTraces(props: unknown) {
  const serialized = JSON.stringify(props)
  for (const trace of FILE_TRACES) {
    expect(serialized).not.toContain(trace)
  }
}

beforeEach(() => {
  mockGetLessonPdfPreview.mockReset()
  mockGetLessonPdfPreview.mockResolvedValue(PREVIEW)
})

describe('resolveLessonClientFiles — guest render', () => {
  it.each([['none'], [null]])('group %s: only the PDF count, no files', async (group) => {
    const props = await resolve(false, group)
    expect(props).not.toHaveProperty('mediaFiles')
    expect(props).not.toHaveProperty('answersFile')
    expect(props.guestFiles).toEqual({ pdfCount: 1, preview: null })
    expectNoFileTraces(props)
    expect(mockGetLessonPdfPreview).not.toHaveBeenCalled()
  })

  it('page1: the PDF count and page 1, still no files', async () => {
    const props = await resolve(false, 'page1')
    expect(props).not.toHaveProperty('mediaFiles')
    expect(props).not.toHaveProperty('answersFile')
    expect(props.guestFiles).toEqual({ pdfCount: 1, preview: PREVIEW })
    expectNoFileTraces(props)
    expect(mockGetLessonPdfPreview).toHaveBeenCalledWith('lesson-1', [WORKSHEET])
  })

  it('drops the file references from the lesson doc itself', async () => {
    const { lesson } = await resolve(false, 'none')
    expect(lesson.contentFiles).toBeNull()
    expect(lesson.answersFile).toBeNull()
    expect(lesson.title).toBe('Fractions')
  })
})

describe('resolveLessonClientFiles — signed-in render', () => {
  it('keeps the real files and shows no preview, whatever the group', async () => {
    const props = await resolve(true, 'page1')
    expect(props).toEqual({ lesson: LESSON, mediaFiles: [WORKSHEET], answersFile: ANSWERS })
    expect(mockGetLessonPdfPreview).not.toHaveBeenCalled()
  })
})
