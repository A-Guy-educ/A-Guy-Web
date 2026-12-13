import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  rateLimit: vi.fn(),
  issueLoginCode: vi.fn(),
  checkLoginCode: vi.fn(),
  sendLoginCodeEmail: vi.fn(),
  findUserByEmail: vi.fn(),
  createEmailUser: vi.fn(),
  markEmailVerified: vi.fn(),
}))

vi.mock('@/infra/security/rate-limit', () => ({ rateLimit: mocks.rateLimit }))
vi.mock('@/server/email/services/login-code-service', () => ({
  sendLoginCodeEmail: mocks.sendLoginCodeEmail,
}))
vi.mock('@/server/services/email-login/login-codes', () => ({
  CODE_TTL_MINUTES: 10,
  issueLoginCode: mocks.issueLoginCode,
  checkLoginCode: mocks.checkLoginCode,
}))
vi.mock('@/infra/auth/web-auth', () => ({
  findUserByEmail: mocks.findUserByEmail,
  createEmailUser: mocks.createEmailUser,
  markEmailVerified: mocks.markEmailVerified,
}))

import {
  requestEmailLoginCode,
  verifyEmailLoginCode,
} from '@/server/services/email-login/email-login'

const IP = '203.0.113.7'
const EMAIL = 'dana.cohen@example.com'

describe('requestEmailLoginCode', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.rateLimit.mockResolvedValue({ allowed: true })
    mocks.issueLoginCode.mockResolvedValue('123456')
    mocks.sendLoginCodeEmail.mockResolvedValue({ delivered: true })
  })

  it('mails a code to the normalized address', async () => {
    const result = await requestEmailLoginCode({
      email: '  Dana.Cohen@Example.com ',
      ip: IP,
      locale: 'he',
    })
    expect(result).toEqual({ ok: true, email: EMAIL })
    expect(mocks.issueLoginCode).toHaveBeenCalledWith(EMAIL)
    expect(mocks.sendLoginCodeEmail).toHaveBeenCalledWith({
      to: EMAIL,
      code: '123456',
      validMinutes: 10,
      locale: 'he',
    })
  })

  it.each(['not-an-email', '', 'a@b', '972501234567@whatsapp.invalid'])(
    'rejects %j without spending quota',
    async (email) => {
      const result = await requestEmailLoginCode({ email, ip: IP, locale: 'he' })
      expect(result).toEqual({ ok: false, error: 'invalidEmail' })
      expect(mocks.rateLimit).not.toHaveBeenCalled()
      expect(mocks.sendLoginCodeEmail).not.toHaveBeenCalled()
    },
  )

  it('stops at the first exhausted rate limit and sends nothing', async () => {
    mocks.rateLimit.mockResolvedValueOnce({ allowed: false })
    const result = await requestEmailLoginCode({ email: EMAIL, ip: IP, locale: 'he' })
    expect(result).toEqual({ ok: false, error: 'rateLimited' })
    expect(mocks.rateLimit).toHaveBeenCalledTimes(1)
    expect(mocks.issueLoginCode).not.toHaveBeenCalled()
  })

  it('never keys rate limits on the raw IP or address', async () => {
    await requestEmailLoginCode({ email: EMAIL, ip: IP, locale: 'he' })
    const keys = mocks.rateLimit.mock.calls.map(([opts]) => (opts as { key: string }).key)
    expect(keys).toHaveLength(3)
    expect(keys.join(' ')).not.toContain(IP)
    expect(keys.join(' ')).not.toContain(EMAIL)
  })

  it('reports a failed send', async () => {
    mocks.sendLoginCodeEmail.mockResolvedValue({ delivered: false, reason: 'error' })
    const result = await requestEmailLoginCode({ email: EMAIL, ip: IP, locale: 'he' })
    expect(result).toEqual({ ok: false, error: 'sendFailed' })
  })
})

describe('verifyEmailLoginCode', () => {
  const existingUser = { _id: 'user-1', email: EMAIL }
  const newUser = { _id: 'user-2', email: EMAIL }

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.rateLimit.mockResolvedValue({ allowed: true })
    mocks.checkLoginCode.mockResolvedValue('ok')
    mocks.findUserByEmail.mockResolvedValue(null)
    mocks.createEmailUser.mockResolvedValue({ user: newUser, created: true })
    mocks.markEmailVerified.mockResolvedValue(undefined)
  })

  it('logs into the account with that address and marks it verified', async () => {
    mocks.findUserByEmail.mockResolvedValue(existingUser)
    const result = await verifyEmailLoginCode({ email: EMAIL, code: '123456', ip: IP })
    expect(result).toEqual({ ok: true, user: existingUser, isNewUser: false })
    expect(mocks.markEmailVerified).toHaveBeenCalledWith(existingUser, EMAIL)
    expect(mocks.createEmailUser).not.toHaveBeenCalled()
  })

  it('creates an account on first login, named from the address', async () => {
    const attribution = {
      signupSource: 'direct' as const,
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
    }
    const result = await verifyEmailLoginCode({
      email: 'Dana.Cohen@example.com',
      code: '123456',
      ip: IP,
      attribution,
    })
    expect(result).toEqual({ ok: true, user: newUser, isNewUser: true })
    expect(mocks.createEmailUser).toHaveBeenCalledWith(
      { email: EMAIL, name: 'Dana Cohen' },
      attribution,
    )
  })

  it('does not look up or create a user when the code is wrong', async () => {
    mocks.checkLoginCode.mockResolvedValue('invalid')
    const result = await verifyEmailLoginCode({ email: EMAIL, code: '000000', ip: IP })
    expect(result).toEqual({ ok: false, error: 'invalidCode' })
    expect(mocks.findUserByEmail).not.toHaveBeenCalled()
    expect(mocks.createEmailUser).not.toHaveBeenCalled()
  })

  it('says when a wrong guess used up the code', async () => {
    mocks.checkLoginCode.mockResolvedValue('exhausted')
    const result = await verifyEmailLoginCode({ email: EMAIL, code: '000000', ip: IP })
    expect(result).toEqual({ ok: false, error: 'attemptsExhausted' })
    expect(mocks.findUserByEmail).not.toHaveBeenCalled()
  })

  it('reports expired codes', async () => {
    mocks.checkLoginCode.mockResolvedValue('expired')
    const result = await verifyEmailLoginCode({ email: EMAIL, code: '123456', ip: IP })
    expect(result).toEqual({ ok: false, error: 'expiredCode' })
  })

  it('rejects malformed codes before touching storage', async () => {
    const result = await verifyEmailLoginCode({ email: EMAIL, code: '12ab', ip: IP })
    expect(result).toEqual({ ok: false, error: 'invalidCode' })
    expect(mocks.checkLoginCode).not.toHaveBeenCalled()
  })

  it('is rate limited per IP', async () => {
    mocks.rateLimit.mockResolvedValue({ allowed: false })
    const result = await verifyEmailLoginCode({ email: EMAIL, code: '123456', ip: IP })
    expect(result).toEqual({ ok: false, error: 'rateLimited' })
    expect(mocks.checkLoginCode).not.toHaveBeenCalled()
  })

  it('reports a new user as existing when a parallel signup created it first', async () => {
    mocks.createEmailUser.mockResolvedValue({ user: newUser, created: false })
    const result = await verifyEmailLoginCode({ email: EMAIL, code: '123456', ip: IP })
    expect(result).toEqual({ ok: true, user: newUser, isNewUser: false })
  })
})
