// @vitest-environment jsdom
/**
 * /join for a brand-new account: sign-up returns with `?resume=1&onboard=1`,
 * the class join finishes, and the student goes through the /start card on
 * the class's course (teacher and exam date only) before the course opens.
 * Existing accounts go straight to the course, as before.
 */
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/client/hooks/useCurrentUser', () => ({
  useCurrentUser: () => ({ user: { id: 'u1' }, isLoading: false }),
}))
vi.mock('@/client/utils/guest-session-beacon', () => ({ trackOnboardingStep: vi.fn() }))
vi.mock('@/app/(frontend)/login/login_email-action', () => ({
  sendEmailCodeAction: vi.fn(),
  verifyEmailCodeAction: vi.fn(),
}))

import { StudentJoinForm } from '@/app/(frontend)/join/_components/StudentJoinForm'
import {
  joinOnboardingHref,
  readPendingJoin,
  savePendingJoin,
} from '@/app/(frontend)/join/_lib/join-enrollment'
import { I18nProvider } from '@/ui/web/providers/I18n'

import heMessages from '../../../../src/i18n/he.json'

const CLASS_ID = '64b7f0c2a1b2c3d4e5f60718'
const SCHOOLS = [
  { id: 'school-1', name: 'הדר', classes: [{ id: CLASS_ID, name: 'ז׳1', teacherName: null }] },
]
const PROFILE = { firstName: 'נועה', lastName: 'כהן', phone: '0501234567' }
const COURSE_HREF = '/courses/class-7'

describe('joinOnboardingHref', () => {
  it('opens the /start card on the class course, returning to it', () => {
    expect(joinOnboardingHref('/courses/class-7')).toBe(
      `/start?course=class-7&returnTo=${encodeURIComponent('/courses/class-7')}`,
    )
  })

  it('keeps an encoded slug encoded', () => {
    expect(joinOnboardingHref('/courses/%D7%96')).toBe(
      `/start?course=%D7%96&returnTo=${encodeURIComponent('/courses/%D7%96')}`,
    )
  })

  it('falls back to the course itself for anything unexpected', () => {
    expect(joinOnboardingHref('/somewhere')).toBe('/somewhere')
  })
})

describe('StudentJoinForm — back from sign-up', () => {
  const assign = vi.fn()
  /** A resumed join leaves with replace(), so Back can't land on the resume again. */
  const replace = vi.fn()
  const originalLocation = window.location

  const arriveWith = (search: string) => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, assign, replace, pathname: '/join', search },
    })
  }

  beforeEach(() => {
    assign.mockReset()
    replace.mockReset()
    savePendingJoin({ classId: CLASS_ID, profile: PROFILE })
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(new Response(JSON.stringify({ courseHref: COURSE_HREF }), { status: 200 })),
      ),
    )
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    window.sessionStorage.clear()
    Object.defineProperty(window, 'location', { configurable: true, value: originalLocation })
  })

  const renderForm = () =>
    render(
      <I18nProvider locale="he" messages={heMessages}>
        <StudentJoinForm schools={SCHOOLS} />
      </I18nProvider>,
    )

  it('a brand-new account onboards on the class course after joining', async () => {
    arriveWith('?resume=1&onboard=1')
    renderForm()
    await waitFor(() => expect(replace).toHaveBeenCalledWith(joinOnboardingHref(COURSE_HREF)))
  })

  it('an existing account goes straight to the class course', async () => {
    arriveWith('?resume=1')
    renderForm()
    await waitFor(() => expect(replace).toHaveBeenCalledWith(COURSE_HREF))
  })

  it('leaves the join and its flags in place as it leaves: a late reload must find them', async () => {
    const replaceState = vi.spyOn(window.history, 'replaceState')
    arriveWith('?resume=1&onboard=1')
    renderForm()
    await waitFor(() => expect(replace).toHaveBeenCalled())

    expect(readPendingJoin()).not.toBeNull()
    expect(replaceState).not.toHaveBeenCalled()
    replaceState.mockRestore()
  })

  it('a reload right after the server answered (cancelling the navigation) still finishes', async () => {
    arriveWith('?resume=1&onboard=1')
    renderForm()
    await waitFor(() => expect(replace).toHaveBeenCalledTimes(1))
    cleanup() // the shared-device check reloads /join?resume=1&onboard=1 instead

    renderForm()
    await waitFor(() => expect(replace).toHaveBeenCalledTimes(2))
    expect(replace).toHaveBeenLastCalledWith(joinOnboardingHref(COURSE_HREF))
  })

  it('keeps the join, flags and all, until the server answers — and says it is joining', () => {
    const replaceState = vi.spyOn(window.history, 'replaceState')
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    )
    arriveWith('?resume=1&onboard=1')
    renderForm()

    expect(readPendingJoin()).not.toBeNull()
    expect(replaceState).not.toHaveBeenCalled()
    // The form gives way to a status while the join finishes.
    expect(screen.getByRole('status').textContent).toBe('מצרפים אותך לכיתה…')
    expect(screen.queryByRole('button', { name: /קדימה/ })).toBeNull()
    replaceState.mockRestore()
  })

  it('a reload mid-join (first signed-in page load) picks it up again and finishes', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    )
    arriveWith('?resume=1&onboard=1')
    renderForm()
    cleanup() // the shared-device check reloads the page before the server answered

    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(new Response(JSON.stringify({ courseHref: COURSE_HREF }), { status: 200 })),
      ),
    )
    renderForm()
    await waitFor(() => expect(replace).toHaveBeenCalledWith(joinOnboardingHref(COURSE_HREF)))
  })

  it('a failed join is forgotten and says so', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('{}', { status: 500 }))),
    )
    arriveWith('?resume=1&onboard=1')
    renderForm()

    expect(await screen.findByText('משהו השתבש. נסה שוב בעוד רגע.')).toBeTruthy()
    expect(readPendingJoin()).toBeNull()
    expect(assign).not.toHaveBeenCalled()
    expect(replace).not.toHaveBeenCalled()
  })
})
