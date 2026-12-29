/**
 * Window event fired after the user saves their personal details, so every
 * `useCurrentUser` (the header's name, for one) re-reads the user. Unlike
 * `auth:changed`, it doesn't reset per-student state: the same student is
 * still signed in.
 */

export const USER_PROFILE_CHANGED_EVENT = 'user-profile:changed'

export function signalUserProfileChanged(): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(USER_PROFILE_CHANGED_EVENT))
}
