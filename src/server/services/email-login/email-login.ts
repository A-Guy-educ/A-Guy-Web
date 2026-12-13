/**
 * Email login
 *
 * @fileType service
 * @domain auth
 * @pattern email-login
 * @ai-summary Two-step passwordless login: email a one-time code, then exchange the code for the account with that address (creating one on first login). Rate-limited per address and per IP so the form cannot be used to flood someone's inbox.
 */

import { z } from 'zod'

import {
  createEmailUser,
  findUserByEmail,
  markEmailVerified,
  type createSession,
  type GoogleUserAttribution,
} from '@/infra/auth/web-auth'
import { isWhatsAppPlaceholderEmail } from '@/infra/whatsapp/phone'
import {
  sendLoginCodeEmail,
  type LoginCodeLocale,
} from '@/server/email/services/login-code-service'
import { hashedKey, withinLimit } from '@/server/services/login-codes/login-rate-limit'
import { CODE_TTL_MINUTES, checkLoginCode, issueLoginCode } from './login-codes'
import { nameFromEmail } from './name-from-email'

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE

/** Sends per address: enough for a couple of "didn't get it" retries. */
const SEND_PER_EMAIL = { limit: 3, windowMs: 15 * MINUTE }
const SEND_PER_EMAIL_DAILY = { limit: 10, windowMs: 24 * HOUR }
/** Sends per IP: a school shares one IP, so this is per-class, not per-student. */
const SEND_PER_IP = { limit: 30, windowMs: HOUR }
/** Guesses per IP across all addresses, on top of the 5-per-code limit. */
const VERIFY_PER_IP = { limit: 60, windowMs: 15 * MINUTE }

const CODE_FORMAT = /^\d{6}$/
const EMAIL_SCHEMA = z.string().trim().toLowerCase().max(254).email()

export type SendCodeResult =
  { ok: true; email: string } | { ok: false; error: 'invalidEmail' | 'rateLimited' | 'sendFailed' }

/** The raw user document `createSession` takes. */
type SessionUser = Parameters<typeof createSession>[0]

export type VerifyCodeResult =
  | { ok: true; user: SessionUser; isNewUser: boolean }
  | {
      ok: false
      /** `attemptsExhausted`: this wrong guess was the code's last — a new code is needed. */
      error: 'invalidEmail' | 'invalidCode' | 'attemptsExhausted' | 'expiredCode' | 'rateLimited'
    }

/** Lowercased and trimmed, or null when it is not an address we can mail. */
function normalizeEmail(raw: string): string | null {
  const parsed = EMAIL_SCHEMA.safeParse(raw)
  if (!parsed.success || isWhatsAppPlaceholderEmail(parsed.data)) return null
  return parsed.data
}

export async function requestEmailLoginCode(input: {
  email: string
  ip: string
  locale: LoginCodeLocale
}): Promise<SendCodeResult> {
  const email = normalizeEmail(input.email)
  if (!email) return { ok: false, error: 'invalidEmail' }

  // Checked in sequence so a blocked IP does not also burn the address's quota.
  if (
    !(await withinLimit(`email-send:ip:${hashedKey(input.ip)}`, SEND_PER_IP)) ||
    !(await withinLimit(`email-send:email:${hashedKey(email)}`, SEND_PER_EMAIL)) ||
    !(await withinLimit(`email-send:email-daily:${hashedKey(email)}`, SEND_PER_EMAIL_DAILY))
  ) {
    return { ok: false, error: 'rateLimited' }
  }

  const code = await issueLoginCode(email)
  const sent = await sendLoginCodeEmail({
    to: email,
    code,
    validMinutes: CODE_TTL_MINUTES,
    locale: input.locale,
  })
  if (!sent.delivered) return { ok: false, error: 'sendFailed' }
  return { ok: true, email }
}

export async function verifyEmailLoginCode(input: {
  email: string
  code: string
  ip: string
  /** Stamped on the account only if this login creates it. */
  attribution?: GoogleUserAttribution
}): Promise<VerifyCodeResult> {
  const email = normalizeEmail(input.email)
  if (!email) return { ok: false, error: 'invalidEmail' }

  const code = input.code.trim()
  if (!CODE_FORMAT.test(code)) return { ok: false, error: 'invalidCode' }

  if (!(await withinLimit(`email-verify:ip:${hashedKey(input.ip)}`, VERIFY_PER_IP))) {
    return { ok: false, error: 'rateLimited' }
  }

  const check = await checkLoginCode(email, code)
  if (check === 'invalid') return { ok: false, error: 'invalidCode' }
  if (check === 'exhausted') return { ok: false, error: 'attemptsExhausted' }
  if (check === 'expired') return { ok: false, error: 'expiredCode' }

  // Same address as a Google or password account → that account. The code
  // proves the same thing Google's sign-in does: whoever is here reads that inbox.
  const existing = await findUserByEmail(email)
  if (existing) {
    await markEmailVerified(existing, email)
    return { ok: true, user: existing, isNewUser: false }
  }

  const { user, created } = await createEmailUser(
    { email, name: nameFromEmail(email) },
    input.attribution,
  )
  return { ok: true, user, isNewUser: created }
}
