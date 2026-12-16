/**
 * Guest trial (try-first-exercise test): a guest answers a lesson's first
 * exercise before signing in, and nothing about it is kept — not on the
 * server, not in the browser, and nothing carries into the account they then
 * create.
 *
 * The lesson page switches it on while it shows a trial (GuestTrialProvider);
 * the plain functions underneath read it:
 * - learning state (answers, chat walker position) is cached in memory instead
 *   of localStorage, so it is gone on reload — the Google round trip included;
 * - requests that need an account (question attempts, progress, server answer
 *   checks, learning-state sync) are skipped;
 * - the first checked answer records the funnel's `guestExerciseAnswered`.
 *
 * Module state, so client only. What a component renders comes from the
 * React context instead, which also holds during server rendering.
 */

import { trackOnboardingStep } from '@/client/utils/guest-session-beacon'

type LearningStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

let active = false
let answerRecorded = false
const memory = new Map<string, string>()

const memoryStorage: LearningStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => void memory.set(key, value),
  removeItem: (key) => void memory.delete(key),
}

export function setGuestTrialMode(on: boolean): void {
  // On the server this state would be shared by every request.
  if (typeof window === 'undefined') return
  if (!on) memory.clear()
  active = on
}

export function isGuestTrialMode(): boolean {
  return active
}

/** Where learning state is cached: localStorage, or memory during a guest trial. */
export function learningStorage(): LearningStorage {
  return active ? memoryStorage : window.localStorage
}

/** Records `guestExerciseAnswered` for the first answer a guest checks. */
export function recordGuestAnswerChecked(): void {
  if (!active || answerRecorded) return
  answerRecorded = true
  trackOnboardingStep('guestExerciseAnswered')
}
