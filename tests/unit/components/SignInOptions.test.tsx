// @vitest-environment jsdom
/**
 * The shared sign-in block, laid out like /login: the Google button and the
 * same-size "המשך עם מייל" button, the latter only while email login is on
 * and nobody is signed in. Opening email records `emailChosen` with the
 * place's trigger and signs in to the same returnTo; a pending code reopens
 * the form on its code step after a reload.
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { writePendingEmailCode } from '@/client/state/localStorage/pendingEmailCode'
import { SignInOptions, showsEmailSignIn } from '@/ui/web/auth/SignInOptions'
import { EmailLoginProvider } from '@/ui/web/providers/EmailLoginProvider'
import { I18nProvider } from '@/ui/web/providers/I18n'

import heMessages from '../../../src/i18n/he.json'

const mocks = vi.hoisted(() => ({
  user: null as null | { id: string },
  trackOnboardingStep: vi.fn(),
  sendEmailCodeAction: vi.fn(),
  verifyEmailCodeAction: vi.fn(),
}))

vi.mock('@/client/hooks/useCurrentUser', () => ({
  useCurrentUser: () => ({ user: mocks.user, isLoading: false }),
}))
vi.mock('@/client/utils/guest-session-beacon', () => ({
  trackOnboardingStep: mocks.trackOnboardingStep,
}))
vi.mock('@/app/(frontend)/login/login_email-action', () => ({
  sendEmailCodeAction: mocks.sendEmailCodeAction,
  verifyEmailCodeAction: mocks.verifyEmailCodeAction,
}))

const EMAIL_BUTTON = 'המשך עם מייל'
const TRIGGER = { type: 'lesson', id: 'lesson-1' } as const

function renderBlock(emailLoginEnabled: boolean, onChoose?: () => void) {
  return render(
    <I18nProvider locale="he" messages={heMessages}>
      <EmailLoginProvider enabled={emailLoginEnabled}>
        <SignInOptions returnTo="/courses/c" onboardingTrigger={TRIGGER} onChoose={onChoose} />
      </EmailLoginProvider>
    </I18nProvider>,
  )
}

const emailButton = () => screen.queryByRole('button', { name: EMAIL_BUTTON })

beforeEach(() => {
  mocks.user = null
  vi.clearAllMocks()
})

afterEach(() => {
  cleanup()
  window.localStorage.clear()
})

describe('showsEmailSignIn', () => {
  it('only while email login is on and nobody is signed in', () => {
    expect(showsEmailSignIn({ emailLoginEnabled: true, signedIn: false })).toBe(true)
    expect(showsEmailSignIn({ emailLoginEnabled: false, signedIn: false })).toBe(false)
    expect(showsEmailSignIn({ emailLoginEnabled: true, signedIn: true })).toBe(false)
  })
})

describe('SignInOptions', () => {
  it('offers email to a signed-in visitor only where asked to (shared school computers)', () => {
    mocks.user = { id: 'u1' }
    const { rerender } = renderBlock(true)
    expect(emailButton()).toBeNull()

    rerender(
      <I18nProvider locale="he" messages={heMessages}>
        <EmailLoginProvider enabled>
          <SignInOptions returnTo="/courses/c" emailWhenSignedIn />
        </EmailLoginProvider>
      </I18nProvider>,
    )
    expect(emailButton()).toBeTruthy()
  })

  it('offers Google and a same-size email button to a guest while email login is on', () => {
    renderBlock(true)
    const google = screen.getByRole('link')
    expect(google.getAttribute('href')).toBe(
      `/api/oauth/google?returnTo=${encodeURIComponent('/courses/c')}`,
    )
    expect(emailButton()).toBeTruthy()
    expect(emailButton()!.className).toContain('h-14 w-full')
    expect(google.className).toContain('h-14 w-full')
  })

  it('is Google only while email login is off', () => {
    renderBlock(false)
    expect(screen.getByRole('link')).toBeTruthy()
    expect(emailButton()).toBeNull()
  })

  it('is Google only once someone is signed in', () => {
    mocks.user = { id: 'u1' }
    renderBlock(true)
    expect(emailButton()).toBeNull()
  })

  it('opens the email form in place, recording the choice with the trigger', () => {
    const onChoose = vi.fn()
    renderBlock(true, onChoose)
    fireEvent.click(emailButton()!)

    expect(onChoose).toHaveBeenCalledTimes(1)
    expect(mocks.trackOnboardingStep.mock.calls).toEqual([['emailChosen', TRIGGER]])
    expect(screen.getByLabelText('כתובת מייל')).toBeTruthy()
    expect(emailButton()).toBeNull()
  })

  it('signs in to the same returnTo as the Google button', async () => {
    mocks.sendEmailCodeAction.mockResolvedValue({ success: true })
    mocks.verifyEmailCodeAction.mockResolvedValue({ success: false, error: 'invalidCode' })
    renderBlock(true)
    fireEvent.click(emailButton()!)
    fireEvent.change(screen.getByLabelText('כתובת מייל'), {
      target: { value: 'dana@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'שלחו לי קוד למייל' }))
    const codeField = await screen.findByLabelText('קוד')
    fireEvent.change(codeField, { target: { value: '123456' } })
    fireEvent.click(screen.getByRole('button', { name: 'כניסה' }))

    await waitFor(() =>
      expect(mocks.verifyEmailCodeAction).toHaveBeenCalledWith({
        email: 'dana@example.com',
        code: '123456',
        returnTo: '/courses/c',
      }),
    )
  })

  it('reopens on the code step when a code is on its way (back from the mail app)', async () => {
    writePendingEmailCode('dana@example.com')
    renderBlock(true)
    expect(await screen.findByLabelText('קוד')).toBeTruthy()
    // Not a fresh choice: nothing new recorded.
    expect(mocks.trackOnboardingStep).not.toHaveBeenCalled()
  })
})
