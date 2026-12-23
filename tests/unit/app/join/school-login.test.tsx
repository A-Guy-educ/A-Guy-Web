// @vitest-environment jsdom
/**
 * /join/login, the school students' own sign-in: it signs in to
 * `/join?returning=1` (course for a student on a class, the /join form for a
 * new account) and points first-timers at /join.
 */
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/client/hooks/useCurrentUser', () => ({
  useCurrentUser: () => ({ user: null, isLoading: false }),
}))
vi.mock('@/client/utils/guest-session-beacon', () => ({ trackOnboardingStep: vi.fn() }))
vi.mock('@/app/(frontend)/login/login_email-action', () => ({
  sendEmailCodeAction: vi.fn(),
  verifyEmailCodeAction: vi.fn(),
}))

import { SchoolLoginCard } from '@/app/(frontend)/join/_components/SchoolLoginCard'
import { JOIN_RETURNING_PATH } from '@/app/(frontend)/join/_lib/join-enrollment'
import { I18nProvider } from '@/ui/web/providers/I18n'

import heMessages from '../../../../src/i18n/he.json'

afterEach(cleanup)

describe('SchoolLoginCard', () => {
  const renderCard = () =>
    render(
      <I18nProvider locale="he" messages={heMessages}>
        <SchoolLoginCard />
      </I18nProvider>,
    )

  it('signs in to the returning-student check on /join', () => {
    renderCard()

    expect(screen.getByRole('link', { name: /כניסה עם Google/ }).getAttribute('href')).toBe(
      `/api/oauth/google?returnTo=${encodeURIComponent(JOIN_RETURNING_PATH)}`,
    )
  })

  it('points a first-timer to the /join form', () => {
    renderCard()

    expect(screen.getByRole('link', { name: 'להרשמה' }).getAttribute('href')).toBe('/join')
  })
})
