/**
 * What the lesson page hands the client of the lesson's files.
 *
 * Lesson PDFs are public by URL, so a guest render carries no file URLs (or
 * media ids) at all: only the PDF count, and page 1 for the PDF-preview test's
 * `page1` group. Every sign-in from the lesson ends in a full page load, whose
 * signed-in render gets the real files.
 *
 * @fileType service
 * @domain content
 */
import { showsPdfPreview } from '@/infra/analytics/pdf-preview-split'
import type { Lesson, Media } from '@/infra/types/content'

import { type GuestLessonFiles, getLessonPdfPreview } from './lesson-pdf-preview'

export interface LessonClientFiles {
  /** The lesson doc; a guest's has its file references removed. */
  lesson: Lesson
  /** Signed-in renders only. */
  mediaFiles?: Media[]
  /** Signed-in renders only. */
  answersFile?: Media | null
  /** Guest renders only. */
  guestFiles?: GuestLessonFiles
}

export async function resolveLessonClientFiles({
  lesson,
  signedIn,
  mediaFiles,
  answersFile,
  pdfPreviewGroup,
}: {
  lesson: Lesson
  signedIn: boolean
  /** The lesson's content files, loaded for the server render. */
  mediaFiles: Media[]
  answersFile: Media | null
  /** The browser's PDF-preview group, as middleware forwarded it. */
  pdfPreviewGroup: string | null
}): Promise<LessonClientFiles> {
  if (signedIn) return { lesson, mediaFiles, answersFile }

  const preview = showsPdfPreview(false, pdfPreviewGroup)
    ? await getLessonPdfPreview(lesson.id, mediaFiles)
    : null
  return {
    lesson: { ...lesson, contentFiles: null, answersFile: null },
    guestFiles: { pdfCount: mediaFiles.length, preview },
  }
}
