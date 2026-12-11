/**
 * Login Code Email Service
 *
 * Emails the one-time code for passwordless email login. Same Resend setup as
 * `bug-report-service` and `purchase-receipt-service`.
 *
 * Guarantees:
 *  - No-op when `RESEND_API_KEY` is missing (returns `no_adapter`). The login
 *    page only offers email login once `EMAIL_LOGIN_ENABLED=true` too — see
 *    `isEmailLoginConfigured`.
 *  - Never throws on send failure; the caller turns it into a "couldn't send"
 *    message on the form.
 *  - Never logs the recipient or the code.
 *
 * @fileType service
 * @domain email
 * @pattern login-code
 * @ai-summary Sends the 6-digit email-login code via Resend; the login page only offers email login when EMAIL_LOGIN_ENABLED=true and RESEND_API_KEY is set.
 */

import { Resend } from 'resend'

import { logger } from '@/infra/utils/logger/logger'

import { buildLoginCodeEmailEN, buildLoginCodeEmailHE } from '../templates/login-code'

const FALLBACK_FROM = 'support@aguy.co.il'
function getFromAddress(): string {
  return process.env.RESEND_FROM || FALLBACK_FROM
}

export type LoginCodeLocale = 'en' | 'he'

export type SendLoginCodeResult =
  { delivered: true } | { delivered: false; reason: 'no_adapter' | 'error' }

let _resendClient: Resend | null = null
function getResendClient(): Resend | null {
  if (_resendClient) return _resendClient
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return null
  _resendClient = new Resend(apiKey)
  return _resendClient
}

/** Reset the cached Resend client (testing only). */
export function _resetResendClient(): void {
  _resendClient = null
}

/**
 * Opt-in on top of the key: RESEND_API_KEY already exists for receipts, and
 * the sender domain has to be verified before a code can reach anyone.
 */
export function isEmailLoginConfigured(): boolean {
  return process.env.EMAIL_LOGIN_ENABLED === 'true' && Boolean(process.env.RESEND_API_KEY)
}

export async function sendLoginCodeEmail(options: {
  to: string
  code: string
  validMinutes: number
  locale: LoginCodeLocale
}): Promise<SendLoginCodeResult> {
  const resend = getResendClient()
  if (!resend) {
    logger.warn('Login code: RESEND_API_KEY not set — skipping send (no-op fallback)')
    return { delivered: false, reason: 'no_adapter' }
  }

  const data = { code: options.code, validMinutes: options.validMinutes }
  const { subject, html, text } =
    options.locale === 'en' ? buildLoginCodeEmailEN(data) : buildLoginCodeEmailHE(data)

  try {
    const result = await resend.emails.send({
      from: getFromAddress(),
      to: options.to,
      subject,
      html,
      text,
    })
    if (result.error) {
      logger.error({ error: result.error }, 'Login code: Resend rejected the send')
      return { delivered: false, reason: 'error' }
    }
    return { delivered: true }
  } catch (err) {
    logger.error(
      { err: err instanceof Error ? { message: err.message, stack: err.stack } : err },
      'Login code: Resend SDK threw',
    )
    return { delivered: false, reason: 'error' }
  }
}
