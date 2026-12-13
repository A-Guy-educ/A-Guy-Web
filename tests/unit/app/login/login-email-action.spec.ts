/**
 * Email-code sign-in → guest-funnel writes, through the real server actions
 * and session helper (services mocked):
 * - code sent        → onboarding.emailCodeSent
 * - send failed      → onboarding.emailOutcome 'failed'
 * - guesses ran out  → onboarding.emailOutcome 'failed'
 * - existing account → onboarding.emailOutcome 'existing_login', guest cookie dropped
 * - new account      → the guest session is claimed, no outcome
 */

import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  store: null as unknown as ReturnType<typeof cookieStore>,
  requestEmailLoginCode: vi.fn(),
  verifyEmailLoginCode: vi.fn(),
  recordOnboardingStep: vi.fn(),
  recordEmailOutcome: vi.fn(),
  claimGuestSession: vi.fn(),
  createSession: vi.fn(),
  setAuthCookie: vi.fn(),
  applyLessonSignupDefaults: vi.fn(),
}))

function cookieStore(initial: Record<string, string>) {
  const jar = new Map(Object.entries(initial))
  return {
    jar,
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: vi.fn((name: string, value: string) => {
      if (value === '') jar.delete(name)
      else jar.set(name, value)
    }),
  }
}

vi.mock('next/headers', () => ({ cookies: async () => mocks.store }))
vi.mock('@/infra/auth/request-headers', () => ({
  getRequestHeadersSafe: async () => new Headers({ 'x-forwarded-for': '203.0.113.7' }),
}))
vi.mock('@/infra/utils/logger', () => ({ logger: { error: vi.fn(), warn: vi.fn() } }))
vi.mock('@/server/services/email-login/email-login', () => ({
  requestEmailLoginCode: mocks.requestEmailLoginCode,
  verifyEmailLoginCode: mocks.verifyEmailLoginCode,
}))
vi.mock('@/server/services/guest-sessions/guest-session-events', () => ({
  recordOnboardingStep: mocks.recordOnboardingStep,
}))
vi.mock('@/server/services/guest-sessions/guest-session-writer', () => ({
  recordEmailOutcome: mocks.recordEmailOutcome,
  claimGuestSession: mocks.claimGuestSession,
}))
vi.mock('@/infra/auth/web-auth', () => ({
  createSession: mocks.createSession,
  setAuthCookie: mocks.setAuthCookie,
}))
vi.mock('@/server/services/lesson-signup-defaults', () => ({
  applyLessonSignupDefaults: mocks.applyLessonSignupDefaults,
}))

import {
  sendEmailCodeAction,
  verifyEmailCodeAction,
} from '@/app/(frontend)/login/login_email-action'

const GUEST_ID = '3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e'
const LESSON = '/courses/m/chapters/c/lessons/l'
const EMAIL = 'dana@example.com'
const USER_ID = '507f191e810c19729de860ea'

beforeEach(() => {
  vi.clearAllMocks()
  mocks.store = cookieStore({ guest_session_id: GUEST_ID })
  mocks.createSession.mockResolvedValue({ token: 'jwt' })
})

describe('sendEmailCodeAction', () => {
  it('records emailCodeSent on the guest session once the code went out', async () => {
    mocks.requestEmailLoginCode.mockResolvedValue({ ok: true, email: EMAIL })
    expect(await sendEmailCodeAction({ email: EMAIL, locale: 'he' })).toEqual({ success: true })
    expect(mocks.recordOnboardingStep).toHaveBeenCalledWith(GUEST_ID, 'emailCodeSent', null)
    expect(mocks.recordEmailOutcome).not.toHaveBeenCalled()
  })

  it('records a failed send as emailOutcome failed', async () => {
    mocks.requestEmailLoginCode.mockResolvedValue({ ok: false, error: 'sendFailed' })
    expect(await sendEmailCodeAction({ email: EMAIL })).toEqual({
      success: false,
      error: 'sendFailed',
    })
    expect(mocks.recordEmailOutcome).toHaveBeenCalledWith(GUEST_ID, 'failed')
    expect(mocks.recordOnboardingStep).not.toHaveBeenCalled()
  })

  it('records a send that threw as failed too', async () => {
    mocks.requestEmailLoginCode.mockRejectedValue(new Error('db down'))
    expect(await sendEmailCodeAction({ email: EMAIL })).toEqual({
      success: false,
      error: 'sendFailed',
    })
    expect(mocks.recordEmailOutcome).toHaveBeenCalledWith(GUEST_ID, 'failed')
  })

  it('records nothing for a bad address or a rate limit — no send was attempted', async () => {
    mocks.requestEmailLoginCode.mockResolvedValue({ ok: false, error: 'rateLimited' })
    await sendEmailCodeAction({ email: EMAIL })
    mocks.requestEmailLoginCode.mockResolvedValue({ ok: false, error: 'invalidEmail' })
    await sendEmailCodeAction({ email: 'nope' })
    expect(mocks.recordEmailOutcome).not.toHaveBeenCalled()
    expect(mocks.recordOnboardingStep).not.toHaveBeenCalled()
  })

  it('still sends without a guest session, writing nothing', async () => {
    mocks.store = cookieStore({})
    mocks.requestEmailLoginCode.mockResolvedValue({ ok: true, email: EMAIL })
    expect(await sendEmailCodeAction({ email: EMAIL })).toEqual({ success: true })
    expect(mocks.recordOnboardingStep).not.toHaveBeenCalled()
  })
})

describe('verifyEmailCodeAction', () => {
  it('a new account claims the guest session and records no outcome', async () => {
    mocks.verifyEmailLoginCode.mockResolvedValue({
      ok: true,
      user: { _id: USER_ID },
      isNewUser: true,
    })
    const result = await verifyEmailCodeAction({ email: EMAIL, code: '123456', returnTo: LESSON })

    expect(mocks.claimGuestSession).toHaveBeenCalledWith(GUEST_ID, USER_ID)
    expect(mocks.recordEmailOutcome).not.toHaveBeenCalled()
    expect(mocks.store.jar.has('guest_session_id')).toBe(false)
    // Signed up from a lesson: no onboarding, straight back in — as a Google signup.
    expect(result).toEqual({ success: true, destination: LESSON })
  })

  it('an existing account marks existing_login and drops the guest cookie', async () => {
    mocks.verifyEmailLoginCode.mockResolvedValue({
      ok: true,
      user: { _id: USER_ID },
      isNewUser: false,
    })
    const result = await verifyEmailCodeAction({ email: EMAIL, code: '123456', returnTo: LESSON })

    expect(mocks.recordEmailOutcome).toHaveBeenCalledWith(GUEST_ID, 'existing_login')
    expect(mocks.claimGuestSession).not.toHaveBeenCalled()
    expect(mocks.store.jar.has('guest_session_id')).toBe(false)
    expect(result).toEqual({ success: true, destination: LESSON })
  })

  it('records running out of guesses as failed', async () => {
    mocks.verifyEmailLoginCode.mockResolvedValue({ ok: false, error: 'attemptsExhausted' })
    expect(await verifyEmailCodeAction({ email: EMAIL, code: '000000' })).toEqual({
      success: false,
      error: 'attemptsExhausted',
    })
    expect(mocks.recordEmailOutcome).toHaveBeenCalledWith(GUEST_ID, 'failed')
    expect(mocks.createSession).not.toHaveBeenCalled()
  })

  it('records nothing for a wrong guess with tries left, or an expired code', async () => {
    mocks.verifyEmailLoginCode.mockResolvedValue({ ok: false, error: 'invalidCode' })
    await verifyEmailCodeAction({ email: EMAIL, code: '000000' })
    mocks.verifyEmailLoginCode.mockResolvedValue({ ok: false, error: 'expiredCode' })
    await verifyEmailCodeAction({ email: EMAIL, code: '000000' })
    expect(mocks.recordEmailOutcome).not.toHaveBeenCalled()
    expect(mocks.store.jar.get('guest_session_id')).toBe(GUEST_ID)
  })
})

/**
 * Every after-sign-up step of the Google callback
 * (src/app/api/oauth/google/callback/route.ts), done for email too.
 */
describe('email sign-up matches the Google callback', () => {
  const SIGNUP_SOURCE = encodeURIComponent(
    JSON.stringify({
      referrer: 'https://www.google.com/',
      utmSource: 'fb',
      utmMedium: 'cpc',
      utmCampaign: 'winter',
      capturedAt: '2026-12-13T08:00:00Z',
    }),
  )
  const newAccount = () =>
    mocks.verifyEmailLoginCode.mockResolvedValue({
      ok: true,
      user: { _id: USER_ID },
      isNewUser: true,
    })

  it('passes signupSource / utm to the new account and clears the first-touch cookie', async () => {
    mocks.store = cookieStore({ guest_session_id: GUEST_ID, aguy_signup_source: SIGNUP_SOURCE })
    newAccount()
    await verifyEmailCodeAction({ email: EMAIL, code: '123456', returnTo: LESSON })

    expect(mocks.verifyEmailLoginCode).toHaveBeenCalledWith(
      expect.objectContaining({
        attribution: {
          signupSource: 'google',
          utmSource: 'fb',
          utmMedium: 'cpc',
          utmCampaign: 'winter',
        },
      }),
    )
    expect(mocks.store.jar.has('aguy_signup_source')).toBe(false)
  })

  it('claims the guest visit and signs the account in', async () => {
    newAccount()
    await verifyEmailCodeAction({ email: EMAIL, code: '123456', returnTo: LESSON })
    expect(mocks.claimGuestSession).toHaveBeenCalledWith(GUEST_ID, USER_ID)
    expect(mocks.createSession).toHaveBeenCalledWith({ _id: USER_ID })
    expect(mocks.setAuthCookie).toHaveBeenCalled()
  })

  it("from a lesson: no onboarding, the default teacher and the lesson's course", async () => {
    mocks.store = cookieStore({ guest_session_id: GUEST_ID, NEXT_LOCALE: 'en' })
    newAccount()
    const lesson = `${LESSON}?start=1`
    const result = await verifyEmailCodeAction({ email: EMAIL, code: '123456', returnTo: lesson })

    expect(result).toEqual({ success: true, destination: lesson })
    expect(mocks.applyLessonSignupDefaults).toHaveBeenCalledWith({
      userId: USER_ID,
      destination: lesson,
      locale: 'en',
    })
  })

  it('elsewhere: onboarding through the /start wizard, then where they were going', async () => {
    newAccount()
    const result = await verifyEmailCodeAction({
      email: EMAIL,
      code: '123456',
      returnTo: '/courses/algebra',
    })
    expect(result).toEqual({
      success: true,
      destination: `/start?returnTo=${encodeURIComponent('/courses/algebra')}`,
    })
  })

  it('an existing account gets no lesson defaults', async () => {
    mocks.verifyEmailLoginCode.mockResolvedValue({
      ok: true,
      user: { _id: USER_ID },
      isNewUser: false,
    })
    await verifyEmailCodeAction({ email: EMAIL, code: '123456', returnTo: LESSON })
    expect(mocks.applyLessonSignupDefaults).not.toHaveBeenCalled()
  })

  it('after /start, skips onboarding and lesson defaults: the wizard answers win', async () => {
    mocks.store = cookieStore({ guest_session_id: GUEST_ID, start_wizard_completed: '1' })
    newAccount()
    const result = await verifyEmailCodeAction({
      email: EMAIL,
      code: '123456',
      returnTo: LESSON,
    })
    expect(result).toEqual({ success: true, destination: LESSON })
    expect(mocks.applyLessonSignupDefaults).not.toHaveBeenCalled()
    // Used up: the next sign-up on this browser (a shared computer) onboards again.
    expect(mocks.store.jar.has('start_wizard_completed')).toBe(false)
  })

  it('an existing account clears a left-over "wizard done" mark too', async () => {
    mocks.store = cookieStore({ guest_session_id: GUEST_ID, start_wizard_completed: '1' })
    mocks.verifyEmailLoginCode.mockResolvedValue({
      ok: true,
      user: { _id: USER_ID },
      isNewUser: false,
    })
    await verifyEmailCodeAction({ email: EMAIL, code: '123456', returnTo: LESSON })
    expect(mocks.store.jar.has('start_wizard_completed')).toBe(false)
  })

  it('/join: returns to the resume URL that finishes the class enrollment', async () => {
    newAccount()
    const result = await verifyEmailCodeAction({
      email: EMAIL,
      code: '123456',
      returnTo: '/join?resume=1',
    })
    expect(result).toEqual({
      success: true,
      destination: '/join?resume=1&onboard=1',
    })
  })

  it('never redirects off-site, whatever returnTo the client sends', async () => {
    newAccount()
    const result = await verifyEmailCodeAction({
      email: EMAIL,
      code: '123456',
      returnTo: 'https://evil.example/steal',
    })
    expect(result).toEqual({
      success: true,
      destination: `/start?returnTo=${encodeURIComponent('/')}`,
    })
  })
})
