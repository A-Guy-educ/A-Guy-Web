'use server'

import { cookies } from 'next/headers'
import { z } from 'zod'

import type { SafeDestination } from '@/infra/auth/oauth_sanitize'
import { getRequestHeadersSafe } from '@/infra/auth/request-headers'
import { logger } from '@/infra/utils/logger'
import {
  requestEmailLoginCode,
  verifyEmailLoginCode,
} from '@/server/services/email-login/email-login'
import { clientIp, readSignupAttribution, startCodeLoginSession } from './login_code-session'
import { recordGuestEmailCodeSent, recordGuestEmailOutcome } from './login_email-funnel'

export type EmailSendError = 'invalidEmail' | 'rateLimited' | 'sendFailed'
export type EmailVerifyError =
  | 'invalidEmail'
  | 'invalidCode'
  | 'attemptsExhausted'
  | 'expiredCode'
  | 'rateLimited'
  | 'unexpected'

const sendSchema = z.object({
  email: z.string().min(1).max(254),
  locale: z.enum(['he', 'en']).optional(),
})
const verifySchema = z.object({
  email: z.string().min(1).max(254),
  code: z.string().min(1).max(12),
  returnTo: z.string().max(2048).optional(),
})

export async function sendEmailCodeAction(
  input: z.infer<typeof sendSchema>,
): Promise<{ success: true } | { success: false; error: EmailSendError }> {
  const parsed = sendSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: 'invalidEmail' }

  const store = await cookies()
  try {
    const result = await requestEmailLoginCode({
      email: parsed.data.email,
      ip: clientIp(await getRequestHeadersSafe()),
      locale: parsed.data.locale ?? 'he',
    })
    if (result.ok) {
      await recordGuestEmailCodeSent(store)
      return { success: true }
    }
    if (result.error === 'sendFailed') await recordGuestEmailOutcome(store, 'failed')
    return { success: false, error: result.error }
  } catch (error) {
    logger.error({ err: error }, 'Email login code request failed')
    await recordGuestEmailOutcome(store, 'failed')
    return { success: false, error: 'sendFailed' }
  }
}

export async function verifyEmailCodeAction(
  input: z.infer<typeof verifySchema>,
): Promise<
  { success: true; destination: SafeDestination } | { success: false; error: EmailVerifyError }
> {
  const parsed = verifySchema.safeParse(input)
  if (!parsed.success) return { success: false, error: 'invalidCode' }

  try {
    const headers = await getRequestHeadersSafe()
    const store = await cookies()
    const result = await verifyEmailLoginCode({
      email: parsed.data.email,
      code: parsed.data.code,
      ip: clientIp(headers),
      attribution: readSignupAttribution(store, headers) ?? undefined,
    })
    if (!result.ok) {
      if (result.error === 'attemptsExhausted') await recordGuestEmailOutcome(store, 'failed')
      return { success: false, error: result.error }
    }

    // A new account claims the guest session inside startCodeLoginSession.
    if (!result.isNewUser) await recordGuestEmailOutcome(store, 'existing_login')
    const destination = await startCodeLoginSession({
      user: result.user,
      isNewUser: result.isNewUser,
      returnTo: parsed.data.returnTo,
      store,
      headers,
    })
    return { success: true, destination }
  } catch (error) {
    logger.error({ err: error }, 'Email login failed')
    return { success: false, error: 'unexpected' }
  }
}
