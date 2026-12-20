/**
 * Split-test groups stored on a guest-sessions doc as `experiments`, one key
 * per test (try-first-exercise.ts, start-button-split.ts, pdf-preview-split.ts).
 * A test the browser isn't in — its group forced, or the test ended — leaves
 * its key out.
 *
 * Pure and edge-safe — middleware imports it.
 */

import { type PdfPreviewGroup, parsePdfPreviewGroup } from './pdf-preview-split'
import { type StartButtonGroup, parseStartButtonGroup } from './start-button-split'
import { type TryFirstExerciseGroup, parseTryFirstExerciseGroup } from './try-first-exercise'

export interface GuestExperiments {
  tryFirstExercise?: TryFirstExerciseGroup
  startButton?: StartButtonGroup
  pdfPreview?: PdfPreviewGroup
}

interface ExperimentGroups {
  tryFirstExercise: TryFirstExerciseGroup | null
  startButton: StartButtonGroup | null
  pdfPreview: PdfPreviewGroup | null
}

/** The experiments to store for a browser's groups; null when it is in no test. */
export function buildGuestExperiments({
  tryFirstExercise,
  startButton,
  pdfPreview,
}: ExperimentGroups): GuestExperiments | null {
  if (!tryFirstExercise && !startButton && !pdfPreview) return null
  return {
    ...(tryFirstExercise ? { tryFirstExercise } : {}),
    ...(startButton ? { startButton } : {}),
    ...(pdfPreview ? { pdfPreview } : {}),
  }
}

/** Validates experiments received over the middleware loopback; invalid groups are dropped. */
export function parseGuestExperiments(value: unknown): GuestExperiments | null {
  if (!value || typeof value !== 'object') return null
  const { tryFirstExercise, startButton, pdfPreview } = value as Record<string, unknown>
  return buildGuestExperiments({
    tryFirstExercise: parseTryFirstExerciseGroup(tryFirstExercise),
    startButton: parseStartButtonGroup(startButton),
    pdfPreview: parsePdfPreviewGroup(pdfPreview),
  })
}
