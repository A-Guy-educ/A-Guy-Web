/**
 * Email login switch
 *
 * @fileType utility
 * @domain auth
 * @pattern email-login
 * @ai-summary Whether email-code login is on: EMAIL_LOGIN_ENABLED=true and a Resend key. Pure and edge-safe — middleware reads it to decide whether to run the email-option split test.
 */

/**
 * Opt-in on top of the key: RESEND_API_KEY already exists for receipts, and
 * the sender domain has to be verified before a code can reach anyone.
 */
export function isEmailLoginConfigured(): boolean {
  return process.env.EMAIL_LOGIN_ENABLED === 'true' && Boolean(process.env.RESEND_API_KEY)
}
