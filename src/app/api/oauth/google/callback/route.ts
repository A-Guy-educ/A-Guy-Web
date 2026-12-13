import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { classifySignupSource } from '@/infra/analytics/classify-signup-source'
import { GUEST_SESSION_COOKIE, isValidGuestSessionId } from '@/infra/analytics/guest-session-cookie'
import {
  SIGNUP_SOURCE_COOKIE,
  parseSignupSourceCookie,
} from '@/infra/analytics/signup-source-cookie'
import { logOAuthError, logOAuthEvent } from '@/infra/auth/oauth_logger'
import { validateOAuthState } from '@/infra/auth/oauth_state'
import { getPublicBaseUrl } from '@/infra/auth/oauth_url'
import {
  createGoogleUser,
  createSession,
  findUserByEmail,
  findUserByGoogleSub,
  linkGoogleUser,
  setAuthCookie,
  type GoogleUserAttribution,
} from '@/infra/auth/web-auth'
import { sanitizeReturnTo } from '@/infra/auth/oauth_sanitize'
import { getSharedLoginPolicy } from '@/infra/auth/shared-login/policy.env'
import { cookieName as localeCookieName } from '@/i18n/config'
import { getOnboardingRedirect, START_WIZARD_COMPLETED_COOKIE } from '@/infra/onboarding/redirect'
import {
  claimGuestSession,
  recordGoogleOutcome,
  type GoogleOutcome,
} from '@/server/services/guest-sessions/guest-session-writer'
import { applyLessonSignupDefaults } from '@/server/services/lesson-signup-defaults'

const googleUserSchema = z.object({
  sub: z.string().min(1),
  email: z
    .string()
    .email()
    .transform((email) => email.toLowerCase()),
  email_verified: z.literal(true),
  name: z.string().optional(),
  picture: z.string().optional(),
})

export const runtime = 'nodejs'

export async function GET(req: NextRequest): Promise<NextResponse> {
  // public endpoint: OAuth callback validates provider state before creating a session
  const res = new NextResponse(null, { status: 302 })
  const correlationId = crypto.randomUUID()
  const code = req.nextUrl.searchParams.get('code')
  const state = req.nextUrl.searchParams.get('state')
  const { valid, returnTo } = validateOAuthState(req, res, state)
  const wizardCompleted = req.cookies.get(START_WIZARD_COMPLETED_COOKIE)?.value === '1'

  if (!valid || !code) {
    // Google sends `error=access_denied` when the student backs out on its screen.
    const googleError = req.nextUrl.searchParams.get('error')
    await recordGuestGoogleOutcome(req, googleError === 'access_denied' ? 'cancelled' : 'failed')
    res.headers.set('Location', new URL('/login?error=auth_error', req.url).toString())
    return res
  }

  try {
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${getPublicBaseUrl(req)}/api/oauth/google/callback`,
        grant_type: 'authorization_code',
      }),
    })
    const tokenData = (await tokenResponse.json()) as { access_token?: string }
    if (!tokenResponse.ok || !tokenData.access_token) throw new Error('token_exchange_failed')

    const userResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    })
    const google = googleUserSchema.parse(await userResponse.json())

    const byGoogle = await findUserByGoogleSub(google.sub)
    const byEmail = byGoogle ? null : await findUserByEmail(google.email)
    const isNewUser = !byGoogle && !byEmail
    // Attribution is captured on first landing and only stamped when we
    // actually create a new user — existing-user logins never touch these
    // fields so a first touch keeps its original bucket.
    const attribution = isNewUser ? readSignupAttribution(req) : null
    const user = byGoogle ?? byEmail ?? (await createGoogleUser(google, attribution ?? undefined))
    if (!user) throw new Error('user_not_found')
    if (!byGoogle) await linkGoogleUser(user, google)
    if (isNewUser) {
      clearSignupSourceCookie(res)
      await claimGuestSessionForNewUser(req, res, String(user._id))
    } else {
      await markExistingStudentVisit(req, res)
    }

    const { token } = await createSession(user)
    setAuthCookie(res, token, req.headers)
    // One use: whoever signs in next on this browser must not inherit it.
    if (wizardCompleted)
      res.cookies.set(START_WIZARD_COMPLETED_COOKIE, '', { path: '/', maxAge: 0 })
    await logOAuthEvent(isNewUser ? 'user_created' : 'session_issued', {
      correlationId,
      userId: String(user._id),
      googleSub: google.sub,
    })

    // Re-sanitized rather than trusted: `returnTo` comes back from a cookie,
    // and the policy may have changed since the handshake began.
    const safeReturnTo = sanitizeReturnTo(returnTo, getSharedLoginPolicy())
    // Signed up from a lesson: no onboarding, so fill in its answers. The /start
    // wizard's own answers win when the student already went through it.
    if (isNewUser && !wizardCompleted) {
      await applyLessonSignupDefaults({
        userId: String(user._id),
        destination: safeReturnTo,
        locale: req.cookies.get(localeCookieName)?.value,
      })
    }
    const destination = isNewUser
      ? getOnboardingRedirect(safeReturnTo, { skipPersona: wizardCompleted })
      : safeReturnTo

    res.headers.set('Location', new URL(destination, req.url).toString())
    return res
  } catch (error) {
    logOAuthError('callback_failed', error, correlationId)
    await recordGuestGoogleOutcome(req, 'failed')
    res.headers.set('Location', new URL('/login?error=auth_error', req.url).toString())
    return res
  }
}

function readSignupAttribution(req: NextRequest): GoogleUserAttribution | null {
  const raw = req.cookies.get(SIGNUP_SOURCE_COOKIE)?.value
  const payload = parseSignupSourceCookie(raw)
  if (!payload) return null
  return {
    signupSource: classifySignupSource(payload.referrer, req.nextUrl.hostname),
    utmSource: payload.utmSource,
    utmMedium: payload.utmMedium,
    utmCampaign: payload.utmCampaign,
  }
}

function clearSignupSourceCookie(res: NextResponse): void {
  res.cookies.set(SIGNUP_SOURCE_COOKIE, '', { path: '/', maxAge: 0 })
}

/**
 * Link the guest-sessions row this visitor accumulated pre-signup to the new
 * user. Clears the cookie so the same row isn't re-claimed on the next login
 * (or, worse, claimed by a different account sharing the browser).
 */
async function claimGuestSessionForNewUser(
  req: NextRequest,
  res: NextResponse,
  userId: string,
): Promise<void> {
  const sessionId = req.cookies.get(GUEST_SESSION_COOKIE)?.value
  if (!isValidGuestSessionId(sessionId)) return
  await claimGuestSession(sessionId, userId)
  res.cookies.set(GUEST_SESSION_COOKIE, '', { path: '/', maxAge: 0 })
}

/**
 * Stamp how a Google sign-in that created no account ended on this visitor's
 * guest session, for the dashboard funnel. Returns whether a session was found.
 */
async function recordGuestGoogleOutcome(
  req: NextRequest,
  outcome: GoogleOutcome,
): Promise<boolean> {
  const sessionId = req.cookies.get(GUEST_SESSION_COOKIE)?.value
  if (!isValidGuestSessionId(sessionId)) return false
  await recordGoogleOutcome(sessionId, outcome)
  return true
}

/**
 * An existing student logged back in from a guest session. Mark it so the
 * funnel stops counting it as a new visitor, and clear the cookie so the next
 * logged-out visit on this browser (a shared computer's next student) starts
 * a fresh session.
 */
async function markExistingStudentVisit(req: NextRequest, res: NextResponse): Promise<void> {
  if (await recordGuestGoogleOutcome(req, 'existing_login')) {
    res.cookies.set(GUEST_SESSION_COOKIE, '', { path: '/', maxAge: 0 })
  }
}
