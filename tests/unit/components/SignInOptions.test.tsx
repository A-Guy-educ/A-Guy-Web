// @vitest-environment jsdom
/**
 * The shared sign-in block: Google always, the email-code option only while
 * email login is on and nobody is signed in, `emailChosen` recorded with the
 * place's trigger, and a pending code reopening the email form after a reload.
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { writePendingEmailCode } from '@/client/state/localStorage/pendingEmailCode'
import { SignInOptions, showsEmailSignIn } from '@/ui/web/auth/SignInOptions'
import { EmailLoginProvider } from '@/ui/web/providers/EmailLoginProvider'
import { I18nProvider } from '@/ui/web/providers/I18n'

import heMessages from '../../../src/i18n/he.json'

const mocks = vi.hoisted(() => ({
  user: null as null | { id: string },
  trackOnboardingStep: vi.fn(),
}))

vi.mock('@/client/hooks/useCurrentUser', () => ({
  useCurrentUser: () => ({ user: mocks.user, isLoading: false }),
}))
vi.mock('@/client/utils/guest-session-beacon', () => ({
  trackOnboardingStep: mocks.trackOnboardingStep,
}))
vi.mock('@/ui/web/auth/EmailLoginForm', () => ({
  EmailLoginForm: ({ returnTo }: { returnTo: string }) => (
    <div data-testid="email-form" data-return-to={returnTo} />
  ),
}))

const LINK = 'או עם קוד למייל'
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
  it('offers Google and the email code to a guest while email login is on', () => {
    renderBlock(true)
    expect(screen.getByRole('link').getAttribute('href')).toBe(
      `/api/oauth/google?returnTo=${encodeURIComponent('/courses/c')}`,
    )
    expect(screen.getByRole('button', { name: LINK })).toBeTruthy()
  })

  it('is Google only while email login is off', () => {
    renderBlock(false)
    expect(screen.getByRole('link')).toBeTruthy()
    expect(screen.queryByRole('button', { name: LINK })).toBeNull()
  })

  it('is Google only once someone is signed in', () => {
    mocks.user = { id: 'u1' }
    renderBlock(true)
    expect(screen.queryByRole('button', { name: LINK })).toBeNull()
  })

  it('opens the email form in place, to the same returnTo, recording the choice', () => {
    const onChoose = vi.fn()
    renderBlock(true, onChoose)
    fireEvent.click(screen.getByRole('button', { name: LINK }))

    expect(onChoose).toHaveBeenCalledTimes(1)
    expect(mocks.trackOnboardingStep).toHaveBeenCalledWith('emailChosen', TRIGGER)
    expect(screen.getByTestId('email-form').getAttribute('data-return-to')).toBe('/courses/c')
    expect(screen.queryByRole('button', { name: LINK })).toBeNull()
  })

  it('reopens the email form when a code is on its way (back from the mail app)', () => {
    writePendingEmailCode('dana@example.com')
    renderBlock(true)
    expect(screen.getByTestId('email-form')).toBeTruthy()
    // Not a fresh choice: nothing new recorded.
    expect(mocks.trackOnboardingStep).not.toHaveBeenCalled()
  })
})
