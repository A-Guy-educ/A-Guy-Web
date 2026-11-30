'use client'

import { createContext, useContext } from 'react'

import { setGuestTrialMode } from '@/client/state/learningState/guestTrialMode'

/**
 * A guest in the try-first-exercise test working through a lesson: exercise 1
 * is open, the rest show a sign-in card, and nothing that needs an account
 * (AI tutor, read-aloud, saved progress) is offered.
 */
export interface GuestTrial {
  lessonId: string
  /** Where Google brings the student back: this lesson, at the first locked exercise. */
  signInReturnTo: string
}

const GuestTrialContext = createContext<GuestTrial | null>(null)

/** The current lesson's guest trial; null when signed in, in the popup group, or not eligible. */
export function useGuestTrial(): GuestTrial | null {
  return useContext(GuestTrialContext)
}

export function GuestTrialProvider({
  trial,
  children,
}: {
  trial: GuestTrial | null
  children: React.ReactNode
}) {
  // During render, not in an effect: children read learning storage while
  // rendering, and their effects run before this component's would.
  setGuestTrialMode(trial !== null)
  return <GuestTrialContext.Provider value={trial}>{children}</GuestTrialContext.Provider>
}
