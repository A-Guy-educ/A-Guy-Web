/**
 * "Try the first exercise before signing in" split test.
 *
 * - `popup`: today's flow — Start on a lesson opens the Google sign-in popup.
 * - `try`:   Start opens the lesson with exercise 1 only; exercise 2 onwards
 *            shows a sign-in card.
 *
 * Middleware picks the group once per browser, when it opens a new guest
 * session: it is stored on that guest-sessions doc (`experiments`), in an
 * httpOnly cookie for later page loads, and in a request header so the very
 * first render already knows it. Browsers whose guest session predates the
 * test carry no group and keep today's flow.
 *
 * Pure and edge-safe — middleware imports it.
 */

export const TRY_FIRST_EXERCISE_GROUPS = ['try', 'popup'] as const
export type TryFirstExerciseGroup = (typeof TRY_FIRST_EXERCISE_GROUPS)[number]

/**
 * Ends the test by sending every guest to one group (or forces one when
 * testing locally). While set, new browsers are not assigned or recorded —
 * they are not part of a random split.
 */
export const TRY_FIRST_EXERCISE_FORCED_GROUP: TryFirstExerciseGroup | null = null

export const TRY_FIRST_EXERCISE_COOKIE = 'try_first_exercise'

/** Request header middleware forwards to the render; any client-sent value is stripped. */
export const TRY_FIRST_EXERCISE_HEADER = 'x-try-first-exercise'

/** Stored on the guest-sessions doc as `experiments`. */
export interface GuestExperiments {
  tryFirstExercise: TryFirstExerciseGroup
}

export function parseTryFirstExerciseGroup(value: unknown): TryFirstExerciseGroup | null {
  return TRY_FIRST_EXERCISE_GROUPS.includes(value as TryFirstExerciseGroup)
    ? (value as TryFirstExerciseGroup)
    : null
}

/** 50/50 group for a new browser; null while a group is forced. */
export function assignTryFirstExerciseGroup(
  forced: TryFirstExerciseGroup | null = TRY_FIRST_EXERCISE_FORCED_GROUP,
  random: () => number = Math.random,
): TryFirstExerciseGroup | null {
  if (forced) return null
  return random() < 0.5 ? 'try' : 'popup'
}

/** The group a page should follow: the forced one, else the browser's own (null = not in the test). */
export function resolveTryFirstExerciseGroup(
  stored: string | null | undefined,
  forced: TryFirstExerciseGroup | null = TRY_FIRST_EXERCISE_FORCED_GROUP,
): TryFirstExerciseGroup | null {
  return forced ?? parseTryFirstExerciseGroup(stored)
}

/** Validates experiments received over the middleware loopback; null when absent or malformed. */
export function parseGuestExperiments(value: unknown): GuestExperiments | null {
  if (!value || typeof value !== 'object') return null
  const group = parseTryFirstExerciseGroup(
    (value as { tryFirstExercise?: unknown }).tryFirstExercise,
  )
  return group ? { tryFirstExercise: group } : null
}
