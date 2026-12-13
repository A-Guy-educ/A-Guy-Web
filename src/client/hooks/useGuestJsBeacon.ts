/**
 * @fileType hook
 * @domain analytics
 * @pattern anonymous-tracking
 * @ai-summary Fires one "this visitor runs JS" beacon per tab session for
 * anonymous visitors (with `navigator.webdriver`), plus one "first real
 * input" beacon per page load. The server clears `suspectedBot` from them.
 *
 * Gotcha: the beacon waits a moment after hydration so it doesn't race the
 * middleware's after() insert on a first landing. If it still loses the race
 * the server answers `recorded: false` and the next full page load retries.
 */

'use client'

import { useEffect } from 'react'

import { useCurrentUser } from '@/client/hooks/useCurrentUser'
import {
  clearGuestJsConfirmed,
  readGuestJsConfirmed,
  writeGuestJsConfirmed,
} from '@/client/state/sessionStorage/guestJsConfirmed'
import { confirmGuestJs, reportGuestInteraction } from '@/client/utils/guest-session-beacon'

const BEACON_DELAY_MS = 1500

export function useGuestJsBeacon(): void {
  const { user, isLoading } = useCurrentUser()
  const isAnonymous = !user && !isLoading
  const isSignedIn = Boolean(user)

  // Signing out later opens a new guest session in this tab; it needs its own beacon.
  useEffect(() => {
    if (isSignedIn) clearGuestJsConfirmed()
  }, [isSignedIn])

  useEffect(() => {
    if (!isAnonymous || readGuestJsConfirmed()) return
    const timer = window.setTimeout(() => {
      void confirmGuestJs().then((recorded) => {
        if (recorded) writeGuestJsConfirmed()
      })
    }, BEACON_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [isAnonymous])

  useEffect(() => {
    if (!isAnonymous) return
    return armInteractionBeacon()
  }, [isAnonymous])
}

// Real input only: scroll is left out because a script can trigger it.
const INTERACTION_EVENTS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown'] as const
const MAX_INTERACTION_ATTEMPTS = 3

/**
 * Report the first trusted input after BEACON_DELAY_MS (same race guard as
 * the JS beacon), retrying on a later input if the session wasn't there yet.
 * Returns the cleanup for the effect.
 */
function armInteractionBeacon(): () => void {
  let attempts = 0
  let armTimer: number | undefined
  const onInput = (event: Event) => {
    if (!event.isTrusted) return
    detach()
    attempts += 1
    void reportGuestInteraction().then((recorded) => {
      if (!recorded && attempts < MAX_INTERACTION_ATTEMPTS) arm()
    })
  }
  const attach = () =>
    INTERACTION_EVENTS.forEach((name) =>
      window.addEventListener(name, onInput, { capture: true, passive: true }),
    )
  const detach = () =>
    INTERACTION_EVENTS.forEach((name) =>
      window.removeEventListener(name, onInput, { capture: true }),
    )
  const arm = () => {
    armTimer = window.setTimeout(attach, BEACON_DELAY_MS)
  }
  arm()
  return () => {
    window.clearTimeout(armTimer)
    detach()
  }
}
