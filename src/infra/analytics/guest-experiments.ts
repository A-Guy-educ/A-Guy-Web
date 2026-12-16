/**
 * Split-test groups stored on a guest-sessions doc as `experiments`, one key
 * per test (try-first-exercise.ts, start-button-split.ts). A test the browser
 * isn't in — its group forced, or the test ended — leaves its key out.
 *
 * Pure and edge-safe — middleware imports it.
 */

import { type StartButtonGroup, parseStartButtonGroup } from './start-button-split'
import { type TryFirstExerciseGroup, parseTryFirstExerciseGroup } from './try-first-exercise'

export interface GuestExperiments {
  tryFirstExercise?: TryFirstExerciseGroup
  startButton?: StartButtonGroup
}

interface ExperimentGroups {
  tryFirstExercise: TryFirstExerciseGroup | null
  startButton: StartButtonGroup | null
}

/** The experiments to store for a browser's groups; null when it is in no test. */
export function buildGuestExperiments({
  tryFirstExercise,
  startButton,
}: ExperimentGroups): GuestExperiments | null {
  if (!tryFirstExercise && !startButton) return null
  return {
    ...(tryFirstExercise ? { tryFirstExercise } : {}),
    ...(startButton ? { startButton } : {}),
  }
}

/** Validates experiments received over the middleware loopback; invalid groups are dropped. */
export function parseGuestExperiments(value: unknown): GuestExperiments | null {
  if (!value || typeof value !== 'object') return null
  const { tryFirstExercise, startButton } = value as Record<string, unknown>
  return buildGuestExperiments({
    tryFirstExercise: parseTryFirstExerciseGroup(tryFirstExercise),
    startButton: parseStartButtonGroup(startButton),
  })
}
