/**
 * Email-code sign-in option split test, for guests on every lesson.
 *
 * - `google`: the lesson's Start is the Google sign-in, nothing else
 *             (the start-button test's `signin` flow, now everyone's).
 * - `email`:  the same Google Start, plus "or with an email code" under it,
 *             which opens the email-code sign-in on the lesson itself.
 *
 * Why: iPhone guests almost never take the Google sign-in; the guess is that
 * many aren't signed in to Google on that device.
 *
 * Middleware picks the group once per browser, when it opens a new guest
 * session — only while email login is switched on, otherwise nobody is in the
 * test. The group is stored on that guest-sessions doc
 * (`experiments.emailOption`), in an httpOnly cookie for later page loads,
 * and in a request header so the very first render already knows it.
 * Browsers whose guest session predates the test carry no group: Google only
 * on lessons, email still offered on /login.
 *
 * Pure and edge-safe — middleware imports it.
 */

export const EMAIL_OPTION_GROUPS = ['google', 'email'] as const
export type EmailOptionGroup = (typeof EMAIL_OPTION_GROUPS)[number]

/**
 * Ends the test by sending every guest to one group (or forces one when
 * testing locally). While set, new browsers are not assigned or recorded —
 * they are not part of a random split.
 */
export const EMAIL_OPTION_FORCED_GROUP: EmailOptionGroup | null = null

export const EMAIL_OPTION_COOKIE = 'email_option'

/** Request header middleware forwards to the render; any client-sent value is stripped. */
export const EMAIL_OPTION_HEADER = 'x-email-option'

export function parseEmailOptionGroup(value: unknown): EmailOptionGroup | null {
  return EMAIL_OPTION_GROUPS.includes(value as EmailOptionGroup)
    ? (value as EmailOptionGroup)
    : null
}

/** 50/50 group for a new browser; null while email login is off or a group is forced. */
export function assignEmailOptionGroup(
  emailLoginEnabled: boolean,
  forced: EmailOptionGroup | null = EMAIL_OPTION_FORCED_GROUP,
  random: () => number = Math.random,
): EmailOptionGroup | null {
  if (!emailLoginEnabled || forced) return null
  return random() < 0.5 ? 'email' : 'google'
}

/** The group a page should follow: the forced one, else the browser's own (null = not in the test). */
export function resolveEmailOptionGroup(
  stored: string | null | undefined,
  forced: EmailOptionGroup | null = EMAIL_OPTION_FORCED_GROUP,
): EmailOptionGroup | null {
  return forced ?? parseEmailOptionGroup(stored)
}

/** Lesson pages: the email-code link under Start, for guests in the `email` group only. */
export function showsLessonEmailOption(
  signedIn: boolean,
  emailLoginEnabled: boolean,
  stored: string | null | undefined,
  forced: EmailOptionGroup | null = EMAIL_OPTION_FORCED_GROUP,
): boolean {
  return !signedIn && emailLoginEnabled && resolveEmailOptionGroup(stored, forced) === 'email'
}

/**
 * /login: the email option for everyone but the `google` group, so the control
 * group can't reach email through /login. Browsers outside the test keep it.
 */
export function showsLoginEmailOption(
  emailLoginEnabled: boolean,
  stored: string | null | undefined,
  forced: EmailOptionGroup | null = EMAIL_OPTION_FORCED_GROUP,
): boolean {
  return emailLoginEnabled && resolveEmailOptionGroup(stored, forced) !== 'google'
}
