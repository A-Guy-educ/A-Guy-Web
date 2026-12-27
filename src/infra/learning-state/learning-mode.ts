/**
 * @fileType types
 * @domain classroom
 * @ai-summary A school student's class / solo switch ("בית ספר" / "פרטי"), shared by the server service, its API route, and the header switch.
 *
 * Class mode shows only what the student's teacher left open; solo is the
 * regular (B2C) experience. Students on a class roster start in class mode;
 * everyone else is always solo and gets no switch.
 */

import type { StoredLearningStateRef } from './refs'

export const LEARNING_MODES = ['class', 'solo'] as const
export type LearningMode = (typeof LEARNING_MODES)[number]

/** One stored choice per student, whatever course they are on. */
export const LEARNING_MODE_REF: StoredLearningStateRef = { kind: 'learning-mode', key: 'student' }

/** Class mode unless the student picked solo: a school student starts in class. */
export function parseLearningMode(state: unknown): LearningMode {
  return (state as { mode?: unknown } | null | undefined)?.mode === 'solo' ? 'solo' : 'class'
}
