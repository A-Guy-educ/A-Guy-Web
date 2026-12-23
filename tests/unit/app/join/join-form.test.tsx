// @vitest-environment jsdom
/**
 * The /join form itself: every missing field is marked at once, a lone
 * school is already picked, "כבר רשום?" leads to the returning sign-in, and
 * an account sent back from "כבר הייתי כאן" is told to register.
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/client/hooks/useCurrentUser', () => ({
  useCurrentUser: () => ({ user: null, isLoading: false }),
}))
vi.mock('@/client/utils/guest-session-beacon', () => ({ trackOnboardingStep: vi.fn() }))
vi.mock('@/app/(frontend)/login/login_email-action', () => ({
  sendEmailCodeAction: vi.fn(),
  verifyEmailCodeAction: vi.fn(),
}))

import { StudentJoinForm } from '@/app/(frontend)/join/_components/StudentJoinForm'
import { JOIN_RETURNING_PATH } from '@/app/(frontend)/join/_lib/join-enrollment'
import { I18nProvider } from '@/ui/web/providers/I18n'

import heMessages from '../../../../src/i18n/he.json'

const CLASS = { id: '64b7f0c2a1b2c3d4e5f60718', name: 'ט׳ 1/2', teacherName: 'גיא' }
const ALON = { id: 'school-1', name: 'תיכון אלון', classes: [CLASS] }
const ORT = { id: 'school-2', name: 'אורט', classes: [{ ...CLASS, id: 'c2' }] }

const renderForm = (props: Partial<Parameters<typeof StudentJoinForm>[0]> = {}) =>
  render(
    <I18nProvider locale="he" messages={heMessages}>
      <StudentJoinForm schools={[ALON, ORT]} {...props} />
    </I18nProvider>,
  )

afterEach(cleanup)

describe('StudentJoinForm', () => {
  it('marks every missing field in red at once, with a summary', () => {
    renderForm()
    fireEvent.click(screen.getByRole('button', { name: /כניסה עם Google/ }))

    for (const message of [
      'צריך לבחור בית ספר',
      'צריך לבחור כיתה',
      'צריך לכתוב שם פרטי',
      'צריך לכתוב שם משפחה',
      'צריך מספר נייד של 10 ספרות שמתחיל ב-05',
    ]) {
      expect(screen.getByText(message)).toBeTruthy()
    }
    expect(screen.getByRole('alert').textContent).toBe('יש שדות חסרים, הם מסומנים באדום.')
  })

  it('clears a field’s mark once it is filled', () => {
    renderForm()
    fireEvent.click(screen.getByRole('button', { name: /כניסה עם Google/ }))
    fireEvent.change(screen.getByLabelText('שם פרטי'), { target: { value: 'נועה' } })

    expect(screen.queryByText('צריך לכתוב שם פרטי')).toBeNull()
    expect(screen.getByText('צריך לכתוב שם משפחה')).toBeTruthy()
  })

  it('picks a lone school already', () => {
    render(
      <I18nProvider locale="he" messages={heMessages}>
        <StudentJoinForm schools={[ALON]} />
      </I18nProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: /כניסה עם Google/ }))

    expect(screen.queryByText('צריך לבחור בית ספר')).toBeNull()
    expect(screen.getByText('צריך לבחור כיתה')).toBeTruthy()
  })

  it('"כבר רשום?" leads to the returning sign-in', () => {
    renderForm()
    const returning = screen.getByRole('region', { name: 'כבר הייתי כאן' })
    returning.scrollIntoView = vi.fn()

    fireEvent.click(screen.getByRole('button', { name: 'כניסה בלי למלא שוב' }))

    const signIn = returning.querySelector('a')
    expect(document.activeElement).toBe(signIn)
    expect(signIn?.getAttribute('href')).toBe(
      `/api/oauth/google?returnTo=${encodeURIComponent(JOIN_RETURNING_PATH)}`,
    )
  })

  it('tells an account from "כבר הייתי כאן" that is on no class to register', () => {
    renderForm({ signedIn: true, notFound: true })

    expect(screen.getByText('לא מצאנו אותך באף כיתה')).toBeTruthy()
    expect(screen.getByRole('region', { name: 'נרשמת עם חשבון אחר?' })).toBeTruthy()
    expect(screen.queryByText('כבר רשום?')).toBeNull()
    expect(screen.getByRole('button', { name: /הצטרפות לכיתה/ })).toBeTruthy()
  })
})
