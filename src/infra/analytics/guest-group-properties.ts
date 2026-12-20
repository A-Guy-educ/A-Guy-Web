/**
 * A guest's split-test groups as Mixpanel properties, so session recordings can
 * be filtered by group ("guest_lesson_viewed where pdf_preview_group = page1").
 * Group names only — no personal data.
 */

import type { PdfPreviewGroup } from './pdf-preview-split'
import type { StartButtonGroup } from './start-button-split'

/** The groups a guest render resolved; null = not in that test. */
export interface GuestTestGroups {
  startButton: StartButtonGroup | null
  pdfPreview: PdfPreviewGroup | null
}

export interface GuestGroupProperties {
  start_button_group?: StartButtonGroup
  pdf_preview_group?: PdfPreviewGroup
}

/** A test the guest isn't in is left out, never sent as null. */
export function guestGroupProperties({
  startButton,
  pdfPreview,
}: GuestTestGroups): GuestGroupProperties {
  return {
    ...(startButton ? { start_button_group: startButton } : {}),
    ...(pdfPreview ? { pdf_preview_group: pdfPreview } : {}),
  }
}
