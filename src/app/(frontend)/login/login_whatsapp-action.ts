'use server'

import { cookies } from 'next/headers'
import { z } from 'zod'

import type { SafeDestination } from '@/infra/auth/oauth_sanitize'
import { getRequestHeadersSafe } from '@/infra/auth/request-headers'
import { logger } from '@/infra/utils/logger'
import {
  requestWhatsAppLoginCode,
  verifyWhatsAppLoginCode,
} from '@/server/services/whatsapp-login/whatsapp-login'
import { clientIp, readSignupAttribution, startCodeLoginSession } from './login_code-session'

export type WhatsAppSendError = 'invalidPhone' | 'rateLimited' | 'sendFailed'
export type WhatsAppVerifyError =
  'invalidPhone' | 'invalidCode' | 'expiredCode' | 'rateLimited' | 'unexpected'

const sendSchema = z.object({ phone: z.string().min(1).max(32) })
const verifySchema = z.object({
  phone: z.string().min(1).max(32),
  code: z.string().min(1).max(12),
  returnTo: z.string().max(2048).optional(),
})

export async function sendWhatsAppCodeAction(
  input: z.infer<typeof sendSchema>,
): Promise<{ success: true } | { success: false; error: WhatsAppSendError }> {
  const parsed = sendSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: 'invalidPhone' }

  try {
    const result = await requestWhatsAppLoginCode({
      phone: parsed.data.phone,
      ip: clientIp(await getRequestHeadersSafe()),
    })
    return result.ok ? { success: true } : { success: false, error: result.error }
  } catch (error) {
    logger.error({ err: error }, 'WhatsApp code request failed')
    return { success: false, error: 'sendFailed' }
  }
}

export async function verifyWhatsAppCodeAction(
  input: z.infer<typeof verifySchema>,
): Promise<
  { success: true; destination: SafeDestination } | { success: false; error: WhatsAppVerifyError }
> {
  const parsed = verifySchema.safeParse(input)
  if (!parsed.success) return { success: false, error: 'invalidCode' }

  try {
    const headers = await getRequestHeadersSafe()
    const store = await cookies()
    const result = await verifyWhatsAppLoginCode({
      phone: parsed.data.phone,
      code: parsed.data.code,
      ip: clientIp(headers),
      attribution: readSignupAttribution(store, headers) ?? undefined,
    })
    if (!result.ok) return { success: false, error: result.error }

    const destination = await startCodeLoginSession({
      user: result.user,
      isNewUser: result.isNewUser,
      returnTo: parsed.data.returnTo,
      store,
      headers,
    })
    return { success: true, destination }
  } catch (error) {
    logger.error({ err: error }, 'WhatsApp login failed')
    return { success: false, error: 'unexpected' }
  }
}
