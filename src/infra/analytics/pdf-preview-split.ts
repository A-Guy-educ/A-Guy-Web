/**
 * Lesson PDF preview split test, for guests on lessons with a PDF.
 *
 * - `none`:  today — guests see none of the lesson's PDF before signing in.
 * - `page1`: the intro shows page 1 of the lesson's first PDF, with a sign-up
 *            card under it for the rest.
 *
 * Middleware picks the group once per browser, when it opens a new guest
 * session, with its own random draw: the start-button test runs at the same
 * time, independently. The group is stored on that guest-sessions doc
 * (`experiments.pdfPreview`), in an httpOnly cookie for later page loads, and
 * in a request header so the very first render already knows it. Browsers
 * whose guest session predates the test carry no group and see today's page.
 *
 * Pure and edge-safe — middleware imports it.
 */

export const PDF_PREVIEW_GROUPS = ['none', 'page1'] as const
export type PdfPreviewGroup = (typeof PDF_PREVIEW_GROUPS)[number]

/**
 * Ends the test by sending every guest to one group (or forces one when
 * testing locally). While set, new browsers are not assigned or recorded —
 * they are not part of a random split.
 */
export const PDF_PREVIEW_FORCED_GROUP: PdfPreviewGroup | null = null

/** How a guest first tried to use page 1: tap/click, right-click or Android long-press, iPhone long-press. */
export const PDF_PREVIEW_TAP_GESTURES = ['click', 'contextmenu', 'hold'] as const
export type PdfPreviewTapGesture = (typeof PDF_PREVIEW_TAP_GESTURES)[number]

export const PDF_PREVIEW_COOKIE = 'pdf_preview'

/** Request header middleware forwards to the render; any client-sent value is stripped. */
export const PDF_PREVIEW_HEADER = 'x-pdf-preview'

export function parsePdfPreviewGroup(value: unknown): PdfPreviewGroup | null {
  return PDF_PREVIEW_GROUPS.includes(value as PdfPreviewGroup) ? (value as PdfPreviewGroup) : null
}

/** 50/50 group for a new browser; null while a group is forced. */
export function assignPdfPreviewGroup(
  forced: PdfPreviewGroup | null = PDF_PREVIEW_FORCED_GROUP,
  random: () => number = Math.random,
): PdfPreviewGroup | null {
  if (forced) return null
  return random() < 0.5 ? 'page1' : 'none'
}

/** The group a page should follow: the forced one, else the browser's own (null = not in the test). */
export function resolvePdfPreviewGroup(
  stored: string | null | undefined,
  forced: PdfPreviewGroup | null = PDF_PREVIEW_FORCED_GROUP,
): PdfPreviewGroup | null {
  return forced ?? parsePdfPreviewGroup(stored)
}

/** Whether the lesson intro shows page 1 of the PDF: guests in the `page1` group only. */
export function showsPdfPreview(
  signedIn: boolean,
  stored: string | null | undefined,
  forced: PdfPreviewGroup | null = PDF_PREVIEW_FORCED_GROUP,
): boolean {
  return !signedIn && resolvePdfPreviewGroup(stored, forced) === 'page1'
}
