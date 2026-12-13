/**
 * Lesson Start button split test, for guests on every lesson.
 *
 * - `popup`:  today's flow — Start opens the Google sign-in popup.
 * - `signin`: Start says it is a Google sign-in and one click goes straight
 *             to Google, with no popup.
 *
 * Middleware picks the group once per browser, when it opens a new guest
 * session: it is stored on that guest-sessions doc (`experiments.startButton`),
 * in an httpOnly cookie for later page loads, and in a request header so the
 * very first render already knows it. Browsers whose guest session predates
 * the test carry no group and keep the popup.
 *
 * Ended (a tie): the group is forced to `signin` for everyone, so every guest
 * gets the Google Start, and the email-option test (email-option-split.ts)
 * runs on top of it. `experiments.startButton` stays on the docs that were
 * assigned a group.
 *
 * Pure and edge-safe — middleware imports it.
 */

export const START_BUTTON_GROUPS = ['signin', 'popup'] as const
export type StartButtonGroup = (typeof START_BUTTON_GROUPS)[number]

/**
 * Ends the test by sending every guest to one group (or forces one when
 * testing locally). While set, new browsers are not assigned or recorded —
 * they are not part of a random split.
 */
export const START_BUTTON_FORCED_GROUP: StartButtonGroup | null = 'signin'

export const START_BUTTON_COOKIE = 'start_button'

/** Request header middleware forwards to the render; any client-sent value is stripped. */
export const START_BUTTON_HEADER = 'x-start-button'

export function parseStartButtonGroup(value: unknown): StartButtonGroup | null {
  return START_BUTTON_GROUPS.includes(value as StartButtonGroup)
    ? (value as StartButtonGroup)
    : null
}

/** 50/50 group for a new browser; null while a group is forced. */
export function assignStartButtonGroup(
  forced: StartButtonGroup | null = START_BUTTON_FORCED_GROUP,
  random: () => number = Math.random,
): StartButtonGroup | null {
  if (forced) return null
  return random() < 0.5 ? 'signin' : 'popup'
}

/** The group a page should follow: the forced one, else the browser's own (null = not in the test). */
export function resolveStartButtonGroup(
  stored: string | null | undefined,
  forced: StartButtonGroup | null = START_BUTTON_FORCED_GROUP,
): StartButtonGroup | null {
  return forced ?? parseStartButtonGroup(stored)
}

/** Whether a lesson's Start button is the Google sign-in: guests in the `signin` group only. */
export function startsWithGoogleSignIn(
  signedIn: boolean,
  stored: string | null | undefined,
  forced: StartButtonGroup | null = START_BUTTON_FORCED_GROUP,
): boolean {
  return !signedIn && resolveStartButtonGroup(stored, forced) === 'signin'
}
