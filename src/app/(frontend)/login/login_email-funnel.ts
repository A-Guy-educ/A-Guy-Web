/**
 * Email-code login funnel
 *
 * @fileType utility
 * @domain analytics
 * @pattern anonymous-tracking
 * @ai-summary Guest-funnel writes for email-code sign-in, keyed off the httpOnly guest cookie like the Google callback's: `onboarding.emailCodeSentAt` when a code goes out, `onboarding.emailOutcome` when the sign-in ends without a new account. New accounts claim the session instead (login_code-session.ts).
 */

import type { cookies } from 'next/headers'

import { GUEST_SESSION_COOKIE, isValidGuestSessionId } from '@/infra/analytics/guest-session-cookie'
import { recordOnboardingStep } from '@/server/services/guest-sessions/guest-session-events'
import {
  recordEmailOutcome,
  type EmailOutcome,
} from '@/server/services/guest-sessions/guest-session-writer'

type CookieStore = Awaited<ReturnType<typeof cookies>>

function guestSessionId(store: CookieStore): string | null {
  const sessionId = store.get(GUEST_SESSION_COOKIE)?.value
  return isValidGuestSessionId(sessionId) ? sessionId : null
}

/** A code was actually sent from this guest session. */
export async function recordGuestEmailCodeSent(store: CookieStore): Promise<void> {
  const sessionId = guestSessionId(store)
  if (sessionId) await recordOnboardingStep(sessionId, 'emailCodeSent', null)
}

/**
 * Stamp how the sign-in ended. An existing student also loses the guest
 * cookie, as after a Google login: the next logged-out visit on this browser
 * (a shared computer's next student) starts a fresh session.
 */
export async function recordGuestEmailOutcome(
  store: CookieStore,
  outcome: EmailOutcome,
): Promise<void> {
  const sessionId = guestSessionId(store)
  if (!sessionId) return
  await recordEmailOutcome(sessionId, outcome)
  if (outcome === 'existing_login') {
    store.set(GUEST_SESSION_COOKIE, '', { path: '/', maxAge: 0 })
  }
}
