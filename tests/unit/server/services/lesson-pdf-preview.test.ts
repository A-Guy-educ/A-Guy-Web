/**
 * The PDF-preview service cuts a real one-page file: page 1 of the lesson's
 * first content PDF and nothing else — never another page, never the answers
 * file, nothing for lessons without a PDF or behind a paywall. The page count
 * for the card comes from the whole file.
 */

import { PDFDocument } from 'pdf-lib'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockQueryLessonById = vi.hoisted(() => vi.fn())
const mockQueryMediaByIds = vi.hoisted(() => vi.fn())
const mockFetchAttachmentBuffer = vi.hoisted(() => vi.fn())

vi.mock('next/cache', () => ({ unstable_cache: (fn: () => unknown) => fn }))
vi.mock('@/server/repos/queries/lessons', () => ({ queryLessonById: mockQueryLessonById }))
vi.mock('@/server/repos/queries/media', () => ({ queryMediaByIds: mockQueryMediaByIds }))
vi.mock('@/server/web-api/chat-attachments', () => ({
  fetchAttachmentBuffer: mockFetchAttachmentBuffer,
}))

import type { Lesson, Media } from '@/infra/types/content'
import {
  getLessonPdfPreview,
  loadLessonPdfPreviewFile,
  pdfPreviewVersion,
} from '@/server/services/lesson-pdf-preview'

const LESSON_ID = '64b7f0c2a1b2c3d4e5f60718'
const IMAGE: Media = { id: 'img1', url: '/api/media/file/a.png', mimeType: 'image/png' }
const WORKSHEET: Media = {
  id: 'pdf1',
  url: '/api/media/file/worksheet.pdf',
  filename: 'worksheet.pdf',
  mimeType: 'application/pdf',
  updatedAt: '2026-12-01T10:00:00.000Z',
}
const ANSWERS: Media = {
  id: 'ans1',
  url: '/api/media/file/answers.pdf',
  mimeType: 'application/pdf',
}
/** Each page a different width, so the copied page can be told apart. */
const PAGE_WIDTHS = [300, 400, 500]

async function threePagePdf(): Promise<Buffer> {
  const pdf = await PDFDocument.create()
  for (const width of PAGE_WIDTHS) pdf.addPage([width, 600])
  return Buffer.from(await pdf.save())
}

function lesson(overrides: Partial<Lesson> = {}): Lesson {
  return {
    id: LESSON_ID,
    title: 'Fractions',
    contentFiles: ['img1', 'pdf1'],
    answersFile: 'ans1',
    chapter: { id: 'ch1', course: { id: 'c1', accessType: 'free' } },
    ...overrides,
  } as unknown as Lesson
}

beforeEach(async () => {
  mockQueryLessonById.mockReset()
  mockQueryMediaByIds.mockReset()
  mockFetchAttachmentBuffer.mockReset()
  mockQueryLessonById.mockResolvedValue(lesson())
  mockQueryMediaByIds.mockResolvedValue({ img1: IMAGE, pdf1: WORKSHEET, ans1: ANSWERS })
  mockFetchAttachmentBuffer.mockResolvedValue({
    buffer: await threePagePdf(),
    mimeType: 'application/pdf',
  })
})

describe('loadLessonPdfPreviewFile', () => {
  const current = pdfPreviewVersion(WORKSHEET)

  it('returns a new PDF with exactly page 1 of the first content PDF', async () => {
    const result = await loadLessonPdfPreviewFile(LESSON_ID, current)
    expect(result.kind).toBe('file')
    const preview = await PDFDocument.load((result as { bytes: Uint8Array }).bytes)
    expect(preview.getPageCount()).toBe(1)
    expect(preview.getPage(0).getWidth()).toBe(PAGE_WIDTHS[0])

    // Cut from the worksheet — skipping the image before it — never the answers file.
    expect(mockFetchAttachmentBuffer).toHaveBeenCalledTimes(1)
    expect(mockFetchAttachmentBuffer.mock.calls[0]?.[0]).toMatchObject({ id: 'pdf1' })
    expect(mockQueryMediaByIds).toHaveBeenCalledWith(['img1', 'pdf1'])
  })

  it('returns nothing for a lesson without a PDF', async () => {
    mockQueryLessonById.mockResolvedValue(lesson({ contentFiles: ['img1'] }))
    expect(await loadLessonPdfPreviewFile(LESSON_ID, current)).toEqual({ kind: 'missing' })

    mockQueryLessonById.mockResolvedValue(lesson({ contentFiles: [] }))
    expect(await loadLessonPdfPreviewFile(LESSON_ID, current)).toEqual({ kind: 'missing' })
    expect(mockFetchAttachmentBuffer).not.toHaveBeenCalled()
  })

  it('returns nothing for an unknown, malformed or paid lesson', async () => {
    mockQueryLessonById.mockResolvedValue(null)
    expect(await loadLessonPdfPreviewFile(LESSON_ID, current)).toEqual({ kind: 'missing' })

    expect(await loadLessonPdfPreviewFile('../media/file/x.pdf', current)).toEqual({
      kind: 'missing',
    })

    mockQueryLessonById.mockResolvedValue(lesson({ accessType: 'paid' }))
    expect(await loadLessonPdfPreviewFile(LESSON_ID, current)).toEqual({ kind: 'missing' })

    mockQueryLessonById.mockResolvedValue(
      lesson({
        accessType: 'inherit',
        chapter: { id: 'ch1', course: { id: 'c1', accessType: 'paid' } },
      } as Partial<Lesson>),
    )
    expect(await loadLessonPdfPreviewFile(LESSON_ID, current)).toEqual({ kind: 'missing' })
    expect(mockFetchAttachmentBuffer).not.toHaveBeenCalled()
  })

  it('sends another (or no) version to the current one without reading the file', async () => {
    expect(await loadLessonPdfPreviewFile(LESSON_ID, 'stale-version')).toEqual({
      kind: 'moved',
      url: `/api/lessons/${LESSON_ID}/pdf-preview?v=${current}`,
    })
    expect(await loadLessonPdfPreviewFile(LESSON_ID, null)).toMatchObject({ kind: 'moved' })
    expect(mockFetchAttachmentBuffer).not.toHaveBeenCalled()
  })

  it('versions the file without naming its media doc', () => {
    expect(current).toMatch(/^[0-9a-f]{16}$/)
    expect(current).not.toContain(WORKSHEET.id)
  })

  it('gives a new version when the file changes', () => {
    expect(pdfPreviewVersion({ ...WORKSHEET, updatedAt: '2026-12-02T10:00:00.000Z' })).not.toBe(
      current,
    )
    expect(pdfPreviewVersion({ ...WORKSHEET, id: 'pdf2' })).not.toBe(current)
  })
})

describe('getLessonPdfPreview', () => {
  it('gives the versioned page-1 URL and the whole file’s page count', async () => {
    expect(await getLessonPdfPreview(LESSON_ID, [IMAGE, WORKSHEET])).toEqual({
      url: `/api/lessons/${LESSON_ID}/pdf-preview?v=${pdfPreviewVersion(WORKSHEET)}`,
      totalPages: 3,
    })
  })

  it('uses the stored page count when the media doc has one', async () => {
    expect(await getLessonPdfPreview(LESSON_ID, [{ ...WORKSHEET, pageCount: 13 }])).toMatchObject({
      totalPages: 13,
    })
    expect(mockFetchAttachmentBuffer).not.toHaveBeenCalled()
  })

  it('has nothing to preview without a PDF, for a one-page PDF, or when the file fails', async () => {
    expect(await getLessonPdfPreview(LESSON_ID, [IMAGE])).toBeNull()
    expect(await getLessonPdfPreview(LESSON_ID, [])).toBeNull()

    const onePage = await PDFDocument.create()
    onePage.addPage()
    mockFetchAttachmentBuffer.mockResolvedValue({
      buffer: Buffer.from(await onePage.save()),
      mimeType: 'application/pdf',
    })
    expect(await getLessonPdfPreview(LESSON_ID, [WORKSHEET])).toBeNull()

    mockFetchAttachmentBuffer.mockRejectedValue(new Error('HTTP 502'))
    expect(await getLessonPdfPreview(LESSON_ID, [WORKSHEET])).toBeNull()
  })
})
