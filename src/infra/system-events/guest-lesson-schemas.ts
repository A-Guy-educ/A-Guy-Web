/**
 * @fileType schemas
 * @ai-summary Zod schemas for guest lesson page events: the page view with the guest's split-test groups, and the PDF-preview test's steps. Group names and lesson ids only — no personal data.
 *
 * Zod schemas for guest lesson system events.
 */
import { z } from 'zod'

import { PDF_PREVIEW_GROUPS, PDF_PREVIEW_TAP_GESTURES } from '@/infra/analytics/pdf-preview-split'
import { START_BUTTON_GROUPS } from '@/infra/analytics/start-button-split'

/** A guest opened a lesson page. A test the guest isn't in is left out, never null. */
export const GuestLessonViewedSchema = z
  .object({
    lesson_id: z.string().min(1),
    start_button_group: z.enum(START_BUTTON_GROUPS).optional(),
    pdf_preview_group: z.enum(PDF_PREVIEW_GROUPS).optional(),
    has_pdf_preview: z.boolean(),
  })
  .strict()

/** PDF-preview test steps, each once per page load; only `tapped` says how. */
export const PdfPreviewStepSchema = z.union([
  z
    .object({
      lesson_id: z.string().min(1),
      step: z.enum(['seen', 'card_seen', 'signup_clicked']),
    })
    .strict(),
  z
    .object({
      lesson_id: z.string().min(1),
      step: z.literal('tapped'),
      gesture: z.enum(PDF_PREVIEW_TAP_GESTURES),
    })
    .strict(),
])

export type GuestLessonViewedPayload = z.infer<typeof GuestLessonViewedSchema>
export type PdfPreviewStepPayload = z.infer<typeof PdfPreviewStepSchema>
