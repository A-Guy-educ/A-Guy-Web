'use client'

import React, { createContext, useContext } from 'react'

/**
 * Whether email-code sign-in is on (EMAIL_LOGIN_ENABLED + RESEND_API_KEY).
 * Server-only env vars, so the root layout reads them and hands the answer
 * down — a client component reading them directly would always see `false`.
 */
const EmailLoginContext = createContext(false)

export function EmailLoginProvider({
  enabled,
  children,
}: {
  enabled: boolean
  children: React.ReactNode
}) {
  return <EmailLoginContext.Provider value={enabled}>{children}</EmailLoginContext.Provider>
}

export function useEmailLoginEnabled(): boolean {
  return useContext(EmailLoginContext)
}
