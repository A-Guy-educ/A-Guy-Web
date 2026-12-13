/**
 * Unit tests for the email-login code sender.
 *
 * Pinned behavior:
 *   - no_adapter (and no send) when RESEND_API_KEY is missing
 *   - locale picks the template; the code leads the subject
 *   - Resend errors and SDK throws become `error`, never a throw
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const sendMock = vi.fn()
vi.mock('resend', () => {
  class Resend {
    emails = { send: sendMock }
    constructor(_apiKey: string) {
      void _apiKey
    }
  }
  return { Resend }
})

vi.mock('@/infra/utils/logger/logger', () => ({
  logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() },
}))

import { isEmailLoginConfigured } from '@/infra/auth/email-login-config'
import { _resetResendClient, sendLoginCodeEmail } from '@/server/email/services/login-code-service'

const OPTIONS = { to: 'dana@example.com', code: '123456', validMinutes: 10 }

describe('sendLoginCodeEmail', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    _resetResendClient()
    vi.stubEnv('RESEND_API_KEY', 're_test')
    sendMock.mockResolvedValue({ data: { id: 'email-1' }, error: null })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('is a no-op without a Resend key', async () => {
    vi.stubEnv('RESEND_API_KEY', '')
    const result = await sendLoginCodeEmail({ ...OPTIONS, locale: 'he' })
    expect(result).toEqual({ delivered: false, reason: 'no_adapter' })
    expect(sendMock).not.toHaveBeenCalled()
  })

  it('offers email login only when switched on and a key is set', () => {
    vi.stubEnv('EMAIL_LOGIN_ENABLED', '')
    expect(isEmailLoginConfigured()).toBe(false)
    vi.stubEnv('EMAIL_LOGIN_ENABLED', 'true')
    expect(isEmailLoginConfigured()).toBe(true)
    vi.stubEnv('RESEND_API_KEY', '')
    expect(isEmailLoginConfigured()).toBe(false)
  })

  it('sends the Hebrew template with the code up front', async () => {
    const result = await sendLoginCodeEmail({ ...OPTIONS, locale: 'he' })
    expect(result).toEqual({ delivered: true })
    const [message] = sendMock.mock.calls[0] as [
      { to: string; subject: string; html: string; text: string },
    ]
    expect(message.to).toBe('dana@example.com')
    expect(message.subject.startsWith('123456')).toBe(true)
    expect(message.html).toContain('dir="rtl"')
    expect(message.html).toContain('123456')
    expect(message.text).toContain('10 דקות')
  })

  it('sends the English template for English visitors', async () => {
    await sendLoginCodeEmail({ ...OPTIONS, locale: 'en' })
    const [message] = sendMock.mock.calls[0] as [{ subject: string; html: string }]
    expect(message.subject).toBe('123456 is your A-Guy login code')
    expect(message.html).toContain('dir="ltr"')
  })

  it('reports a Resend rejection as an error', async () => {
    sendMock.mockResolvedValue({ data: null, error: { message: 'domain not verified' } })
    const result = await sendLoginCodeEmail({ ...OPTIONS, locale: 'he' })
    expect(result).toEqual({ delivered: false, reason: 'error' })
  })

  it('reports an SDK throw as an error', async () => {
    sendMock.mockRejectedValue(new Error('network down'))
    const result = await sendLoginCodeEmail({ ...OPTIONS, locale: 'he' })
    expect(result).toEqual({ delivered: false, reason: 'error' })
  })
})
