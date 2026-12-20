/**
 * Lesson PDF preview — page 1 of a lesson's first content PDF, for guests in
 * the PDF-preview test (pdf-preview-split.ts).
 *
 * Lesson PDFs are public by URL, so hiding pages in the viewer would hide
 * nothing: the server cuts a real one-page PDF instead, and guests only ever
 * get that file's URL. Everything is keyed by the media id + updatedAt, which
 * only change with the file: the page count sits in Next's data cache, and the
 * one-page file is served under a versioned URL the CDN keeps.
 *
 * @fileType service
 * @domain content
 * @pattern guest-preview
 * @ai-summary Never returns more than page 1, and only of a lesson's own content file — never
 * the answers file. Paid and hidden-from-guests (unpublished) lessons get nothing.
 */
import { createHash } from 'crypto'

import { unstable_cache } from 'next/cache'
import { PDFDocument, ParseSpeeds } from 'pdf-lib'

import { resolveAccessType } from '@/infra/auth/access-types'
import type { Course, Lesson, Media } from '@/infra/types/content'
import { logger } from '@/infra/utils/logger/logger'
import { PDF_MAX_BYTES } from '@/server/config/constants'
import { relationId } from '@/server/repos/mongo'
import { queryLessonById } from '@/server/repos/queries/lessons'
import { queryMediaByIds } from '@/server/repos/queries/media'
import { fetchAttachmentBuffer } from '@/server/web-api/chat-attachments'

const LESSON_ID = /^[a-f0-9]{24}$/i

/** What the guest intro needs to show the preview. */
export interface LessonPdfPreview {
  /** The one-page file, versioned so the CDN can keep it. */
  url: string
  /** Pages in the whole PDF, for "N more pages". */
  totalPages: number
}

/**
 * What a guest render gets instead of the lesson's file URLs: how many PDFs
 * the lesson has, and for the PDF-preview test's `page1` group, page 1.
 */
export interface GuestLessonFiles {
  pdfCount: number
  preview: LessonPdfPreview | null
}

export type LessonPdfPreviewFile =
  | { kind: 'missing' }
  /** Asked for another version than the current file: go to this URL instead. */
  | { kind: 'moved'; url: string }
  | { kind: 'file'; bytes: Uint8Array }

function isPdf(media: Media): boolean {
  return media.mimeType === 'application/pdf' || media.mediaType === 'pdf'
}

/** The file the preview is cut from: the lesson's first content file that is a PDF. */
export function firstContentPdf(contentFiles: Media[]): Media | null {
  return contentFiles.find(isPdf) ?? null
}

/**
 * Changes only when the file does: a new upload is a new media id or
 * updatedAt. Hashed, so the URL guests get doesn't name the media doc.
 */
export function pdfPreviewVersion(media: Media): string {
  const updatedAt = new Date(media.updatedAt ?? 0).getTime()
  return createHash('sha256')
    .update(`${media.id}:${Number.isNaN(updatedAt) ? 0 : updatedAt}`)
    .digest('hex')
    .slice(0, 16)
}

export function pdfPreviewUrl(lessonId: string, version: string): string {
  return `/api/lessons/${encodeURIComponent(lessonId)}/pdf-preview?v=${encodeURIComponent(version)}`
}

async function loadPdf(media: Media): Promise<PDFDocument> {
  const loaded = await fetchAttachmentBuffer({ ...media })
  if (!loaded) throw new Error('PDF not found')
  if (loaded.buffer.length > PDF_MAX_BYTES) throw new Error('PDF too large')
  // No ignoreEncryption: an encrypted PDF can't be cut, so it gets no preview.
  // Parsed in one go: pdf-lib otherwise yields every 100 objects, and React's
  // dev-only async tracking overflows the stack walking that chain of awaits.
  return PDFDocument.load(new Uint8Array(loaded.buffer), {
    updateMetadata: false,
    parseSpeed: ParseSpeeds.Fastest,
  })
}

async function countPages(media: Media): Promise<number> {
  if (typeof media.pageCount === 'number' && media.pageCount > 0) return media.pageCount
  // Throws rather than returning on failure, so a failed read is never cached.
  const pageCount = (
    await unstable_cache(
      async () => (await loadPdf(media)).getPageCount(),
      ['lesson-pdf-preview-pages', pdfPreviewVersion(media)],
    )
  )()
  return pageCount
}

/** A new PDF holding only the first page of `source`. */
export async function firstPageOnly(source: PDFDocument): Promise<Uint8Array> {
  const preview = await PDFDocument.create()
  const [page] = await preview.copyPages(source, [0])
  preview.addPage(page)
  return preview.save({ objectsPerTick: Infinity })
}

/**
 * The preview for a lesson whose content files the page already loaded; null
 * when there is nothing worth previewing — no PDF, a one-page PDF, or a file
 * that can't be read (the guest then sees today's page).
 */
export async function getLessonPdfPreview(
  lessonId: string,
  contentFiles: Media[],
): Promise<LessonPdfPreview | null> {
  const media = firstContentPdf(contentFiles)
  if (!media) return null
  try {
    const totalPages = await countPages(media)
    if (totalPages < 2) return null
    return { url: pdfPreviewUrl(lessonId, pdfPreviewVersion(media)), totalPages }
  } catch (err) {
    logger.warn({ err, lessonId, mediaId: media.id }, 'lesson-pdf-preview: page count failed')
    return null
  }
}

function isPaid(lesson: Lesson): boolean {
  const chapter = typeof lesson.chapter === 'object' ? lesson.chapter : null
  const course = chapter && typeof chapter.course === 'object' ? (chapter.course as Course) : null
  return resolveAccessType(lesson.accessType, course?.accessType) === 'paid'
}

async function contentPdfOf(lessonId: string): Promise<Media | null> {
  if (!LESSON_ID.test(lessonId)) return null
  const lesson = await queryLessonById({ id: lessonId })
  if (!lesson || isPaid(lesson)) return null

  const ids = (lesson.contentFiles ?? [])
    .map((file) => relationId(file))
    .filter((id): id is string => Boolean(id))
  const mediaById = await queryMediaByIds(ids)
  return firstContentPdf(ids.map((id) => mediaById[id]).filter((file): file is Media => !!file))
}

/**
 * Page 1 of a lesson's first content PDF, for the preview route. Takes a
 * lesson id, never a filename, so it can't be pointed at any other file.
 * A request for an older (or no) version is sent to the current one, so the
 * CDN only ever stores a version under its own URL.
 */
export async function loadLessonPdfPreviewFile(
  lessonId: string,
  version: string | null,
): Promise<LessonPdfPreviewFile> {
  const media = await contentPdfOf(lessonId)
  if (!media) return { kind: 'missing' }

  const current = pdfPreviewVersion(media)
  if (version !== current) return { kind: 'moved', url: pdfPreviewUrl(lessonId, current) }

  try {
    return { kind: 'file', bytes: await firstPageOnly(await loadPdf(media)) }
  } catch (err) {
    logger.warn({ err, lessonId, mediaId: media.id }, 'lesson-pdf-preview: cutting page 1 failed')
    return { kind: 'missing' }
  }
}
