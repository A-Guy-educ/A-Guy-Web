/**
 * Display name from an email address
 *
 * @fileType utility
 * @domain auth
 * @pattern email-login
 * @ai-summary First guess at a name for an account created from an email alone: `dana.cohen92@x` → "Dana Cohen".
 */

/**
 * Email signup asks for nothing but the address, so the name starts as a
 * guess from its local part. When nothing name-like is left (all digits),
 * falls back to the raw local part — the same fallback Google signup uses
 * when Google returns no name.
 */
export function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? ''
  const words = (local.split('+')[0] ?? '')
    .split(/[._-]+/)
    .map((part) => part.replace(/\d+/g, ''))
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  return words.length > 0 ? words.join(' ') : local
}
