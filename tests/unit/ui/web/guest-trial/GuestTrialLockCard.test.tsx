// @vitest-environment jsdom
/**
 * The sign-in card that replaces exercise 2 onwards in a guest trial: Google
 * returns the student to the lesson at exercise 2, the card counts as the
 * lesson's sign-up prompt, and the click as `googleClicked`.
 */

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { setGuestTrialMode } from '@/client/state/learningState/guestTrialMode'
import { GuestTrialProvider } from '@/ui/web/guest-trial/GuestTrialContext'
import { GuestTrialLockCard } from '@/ui/web/guest-trial/GuestTrialLockCard'
import { I18nProvider } from '@/ui/web/providers/I18n'

const mockTrackOnboardingStep = vi.hoisted(() => vi.fn())

vi.mock('@/client/utils/guest-session-beacon', () => ({
  trackOnboardingStep: mockTrackOnboardingStep,
}))

const messages = {
  courses: { guestTrialLockTitle: 'Sign in to keep going', guestTrialLockDescription: 'Desc' },
  auth: { oauth: { continueWithGoogle: 'Continue with Google' } },
}

const trial = { lessonId: 'lesson-1', signInReturnTo: '/courses/c/chapters/h/lessons/l?block=1' }

function renderCard(withTrial: boolean) {
  return render(
    <I18nProvider locale="en" messages={messages}>
      <GuestTrialProvider trial={withTrial ? trial : null}>
        <GuestTrialLockCard />
      </GuestTrialProvider>
    </I18nProvider>,
  )
}

describe('GuestTrialLockCard', () => {
  afterEach(() => {
    cleanup()
    setGuestTrialMode(false)
    mockTrackOnboardingStep.mockReset()
  })

  it('sends Google back to the lesson at exercise 2', () => {
    renderCard(true)
    const link = screen.getByRole('link', { name: /Continue with Google/ })
    expect(link.getAttribute('href')).toBe(
      `/api/oauth/google?returnTo=${encodeURIComponent(trial.signInReturnTo)}`,
    )
    expect(screen.getByText('Sign in to keep going')).toBeTruthy()
  })

  it('records the sign-up prompt with the lesson trigger, and the Google click', () => {
    renderCard(true)
    expect(mockTrackOnboardingStep).toHaveBeenCalledWith('signupPromptShown', {
      type: 'lesson',
      id: 'lesson-1',
    })
    fireEvent.click(screen.getByRole('link', { name: /Continue with Google/ }))
    expect(mockTrackOnboardingStep).toHaveBeenLastCalledWith('googleClicked')
  })

  it('renders and records nothing outside a guest trial', () => {
    const { container } = renderCard(false)
    expect(container.textContent).toBe('')
    expect(mockTrackOnboardingStep).not.toHaveBeenCalled()
  })
})
