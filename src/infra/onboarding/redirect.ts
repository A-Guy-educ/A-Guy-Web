/**
 * Onboarding Redirect Utility
 *
 * Decides where a newly registered user lands, wrapping their destination in
 * onboarding unless it is redundant. Sanitization happens at the trust
 * boundary, not here — this takes a destination that has already passed it.
 */

import { returnToPath, type SafeDestination } from '@/infra/auth/oauth_sanitize'

/** The `/start` wizard: teacher, then class and level, then the next exam's date. */
const START_WIZARD_PATH = '/start'
/** The older teacher-only step, kept for class joins (the class decides the course). */
const ONBOARDING_PERSONA_PATH = '/onboarding/persona'
const JOIN_PATH = '/join'

/** `path` is `page` itself or below it (`/start`, `/start?x`, `/start/y`), but not `/starter`. */
function isUnder(path: string, page: string): boolean {
  if (!path.startsWith(page)) return false
  const next = path.charAt(page.length)
  return next === '' || next === '?' || next === '#' || next === '/'
}

const LESSON_PATH = /^\/courses\/([^/?#]+)\/chapters\/[^/?#]+\/lessons\/[^/?#]+(?:[/?#]|$)/

/**
 * The course slug when `destination` is a lesson on this site (sign-up started
 * from it), otherwise `null`. Sibling-app URLs never count.
 */
export function lessonCourseSlug(destination: SafeDestination): string | null {
  const slug = LESSON_PATH.exec(destination)?.[1]
  if (!slug) return null
  try {
    return decodeURIComponent(slug)
  } catch {
    return null
  }
}

/**
 * Cookie set by the `/start` wizard when the user completes the
 * teacher / class / exam-date flow. Its presence means onboarding is
 * redundant: the wizard already collected all of it and saved it locally.
 *
 * Server-side readers (OAuth callback, code sign-in) use this to skip the
 * onboarding wrap and land the new user directly on their destination.
 */
export const START_WIZARD_COMPLETED_COOKIE = 'start_wizard_completed'

/**
 * Where to send a user straight after registration.
 *
 * - When `skipPersona` is true (set from the `/start` flow), returns the
 *   destination verbatim — the wizard already ran, so sending the user
 *   through onboarding again would bounce them into a redundant step and (on
 *   mobile) trigger the cookie-loss round-trip described in #783.
 * - A lesson is returned as is: signing up there gets no onboarding at all, so
 *   the student goes straight into the lesson. Sign-up gives that account
 *   defaults instead (`applyLessonSignupDefaults`).
 * - Otherwise, wraps it in the `/start` wizard, which returns to it when done.
 *   A class join (`/join`) gets the teacher-only step instead: the class
 *   decides the course, so asking for one would contradict it.
 * - A destination already inside onboarding is returned as is.
 *
 * Takes a `SafeDestination` rather than a raw string on purpose. It used to
 * sanitize internally, which meant the signup form — running in the browser,
 * with no view of the trust policy — re-checked an already-safe sibling URL,
 * rejected it, and silently sent every such user to the home page.
 */
export function getOnboardingRedirect(
  destination: SafeDestination,
  options: { skipPersona?: boolean } = {},
): SafeDestination {
  // Compared by path: a sibling destination is an absolute URL, which a prefix
  // check against the raw value would silently never match.
  const path = returnToPath(destination)
  if (isUnder(path, ONBOARDING_PERSONA_PATH) || isUnder(path, START_WIZARD_PATH)) {
    return destination
  }

  if (options.skipPersona || lessonCourseSlug(destination)) {
    return destination
  }

  const onboarding = isUnder(path, JOIN_PATH) ? ONBOARDING_PERSONA_PATH : START_WIZARD_PATH
  return `${onboarding}?returnTo=${encodeURIComponent(destination)}` as SafeDestination
}
