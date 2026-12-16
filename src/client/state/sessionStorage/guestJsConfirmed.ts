/**
 * Whether this tab already told the server "a guest here runs JS". SSR-safe.
 *
 * Per tab in sessionStorage, so the beacon fires once per tab session. Cleared
 * when the visitor signs in: signing out later starts a new guest session in
 * the same tab, and that one needs its own beacon — otherwise it would stay a
 * suspected bot forever.
 */

const GUEST_JS_CONFIRMED_KEY = 'aguy_guest_js_confirmed'

export function readGuestJsConfirmed(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return sessionStorage.getItem(GUEST_JS_CONFIRMED_KEY) === '1'
  } catch {
    return false
  }
}

export function writeGuestJsConfirmed(): void {
  if (typeof window === 'undefined') return
  try {
    sessionStorage.setItem(GUEST_JS_CONFIRMED_KEY, '1')
  } catch {
    // Storage blocked — the server write is idempotent, so a repeat is harmless.
  }
}

export function clearGuestJsConfirmed(): void {
  if (typeof window === 'undefined') return
  try {
    sessionStorage.removeItem(GUEST_JS_CONFIRMED_KEY)
  } catch {
    // Storage blocked: nothing was stored either.
  }
}
