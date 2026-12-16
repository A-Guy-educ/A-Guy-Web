/**
 * "We emailed a code to X" for the email-code sign-in. SSR-safe.
 *
 * On a phone the student leaves for the mail app to read the code, and the
 * browser may reload the tab meanwhile. Keeping the address lets the form
 * open straight on the code step when they come back.
 *
 * It holds an email address on what may be a shared computer, so it only
 * lives as long as the code does (dead after that anyway), is cleared on a
 * successful sign-in, and is listed in USER_SCOPED_KEY_PREFIXES so any other
 * student's sign-in wipes it too.
 */

export const PENDING_EMAIL_CODE_KEY = 'a-guy:pending-email-code'

/** Same lifetime as the code itself (CODE_TTL_MINUTES in login-code-store). */
const MAX_AGE_MS = 10 * 60 * 1000

export interface PendingEmailCode {
  email: string
  /** Epoch ms the code was sent — drives the resend cooldown after a reload. */
  sentAt: number
}

export function readPendingEmailCode(now: number = Date.now()): PendingEmailCode | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(PENDING_EMAIL_CODE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<PendingEmailCode>
    const fresh =
      typeof parsed.email === 'string' &&
      parsed.email.length > 0 &&
      typeof parsed.sentAt === 'number' &&
      now - parsed.sentAt >= 0 &&
      now - parsed.sentAt < MAX_AGE_MS
    if (fresh) return { email: parsed.email as string, sentAt: parsed.sentAt as number }
    localStorage.removeItem(PENDING_EMAIL_CODE_KEY)
    return null
  } catch {
    return null
  }
}

export function writePendingEmailCode(email: string, now: number = Date.now()): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(PENDING_EMAIL_CODE_KEY, JSON.stringify({ email, sentAt: now }))
  } catch {
    // Storage blocked: a reload just starts over at the email step.
  }
}

export function clearPendingEmailCode(): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem(PENDING_EMAIL_CODE_KEY)
  } catch {
    // Nothing stored, or storage blocked.
  }
}
