/**
 * Code login session
 *
 * @fileType utility
 * @domain auth
 * @pattern one-time-code-login
 * @ai-summary Shared by the WhatsApp and email code-login server actions: request IP, first-touch signup attribution, and signing the user in once their code checks out.
 */

import type { cookies } from 'next/headers'

import { classifySignupSource } from '@/infra/analytics/classify-signup-source'
import { GUEST_SESSION_COOKIE, isValidGuestSessionId } from '@/infra/analytics/guest-session-cookie'
import {
  SIGNUP_SOURCE_COOKIE,
  parseSignupSourceCookie,
} from '@/infra/analytics/signup-source-cookie'
import { sanitizeReturnTo, type SafeDestination } from '@/infra/auth/oauth_sanitize'
import type { getRequestHeadersSafe } from '@/infra/auth/request-headers'
import { getSharedLoginPolicy } from '@/infra/auth/shared-login/policy.env'
import { createSession, setAuthCookie, type GoogleUserAttribution } from '@/infra/auth/web-auth'
import { cookieName as localeCookieName } from '@/i18n/config'
import { getOnboardingRedirect, START_WIZARD_COMPLETED_COOKIE } from '@/infra/onboarding/redirect'
import { claimGuestSession } from '@/server/services/guest-sessions/guest-session-writer'
import { applyLessonSignupDefaults } from '@/server/services/lesson-signup-defaults'

type ReadableHeaders = NonNullable<Awaited<ReturnType<typeof getRequestHeadersSafe>>>
type CookieStore = Awaited<ReturnType<typeof cookies>>

/**
 * Vercel sets `x-forwarded-for` itself, so its first hop is the client. The
 * fallback only matters locally, where every request shares one bucket.
 */
export function clientIp(headers: ReadableHeaders | undefined): string {
  const forwarded = headers?.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || headers?.get('x-real-ip') || 'unknown'
}

/** Same first-touch attribution the Google callback stamps on new accounts. */
export function readSignupAttribution(
  store: CookieStore,
  headers: ReadableHeaders | undefined,
): GoogleUserAttribution | null {
  const payload = parseSignupSourceCookie(store.get(SIGNUP_SOURCE_COOKIE)?.value)
  if (!payload) return null
  const host = headers?.get('host')?.split(':')[0]
  return {
    signupSource: classifySignupSource(payload.referrer, host),
    utmSource: payload.utmSource,
    utmMedium: payload.utmMedium,
    utmCampaign: payload.utmCampaign,
  }
}

/**
 * Sign in the user a correct code resolved to, and return where to send them:
 * onboarding for a new account (none when it signed up from a lesson),
 * otherwise back where they came from.
 */
export async function startCodeLoginSession(input: {
  user: Parameters<typeof createSession>[0]
  isNewUser: boolean
  returnTo: string | undefined
  store: CookieStore
  headers: ReadableHeaders | undefined
}): Promise<SafeDestination> {
  const { user, isNewUser, store, headers } = input
  const { token } = await createSession(user)
  setAuthCookie({ cookies: store }, token, headers)

  if (isNewUser) {
    store.set(SIGNUP_SOURCE_COOKIE, '', { path: '/', maxAge: 0 })
    const guestSessionId = store.get(GUEST_SESSION_COOKIE)?.value
    if (isValidGuestSessionId(guestSessionId)) {
      await claimGuestSession(guestSessionId, String(user._id))
      store.set(GUEST_SESSION_COOKIE, '', { path: '/', maxAge: 0 })
    }
  }

  // One use: whoever signs in next on this browser must not inherit it.
  const wizardCompleted = store.get(START_WIZARD_COMPLETED_COOKIE)?.value === '1'
  if (wizardCompleted) store.set(START_WIZARD_COMPLETED_COOKIE, '', { path: '/', maxAge: 0 })

  // The client hands back what the page gave it, but anything arriving at a
  // server action is untrusted — sanitize again against the live policy.
  const safeReturnTo = sanitizeReturnTo(input.returnTo, getSharedLoginPolicy())
  if (!isNewUser) return safeReturnTo

  // Signed up from a lesson: no onboarding, so fill in its answers. The /start
  // wizard's own answers win when the student already went through it.
  if (!wizardCompleted) {
    await applyLessonSignupDefaults({
      userId: String(user._id),
      destination: safeReturnTo,
      locale: store.get(localeCookieName)?.value,
    })
  }
  return getOnboardingRedirect(safeReturnTo, { skipPersona: wizardCompleted })
}
