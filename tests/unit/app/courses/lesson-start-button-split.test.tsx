// @vitest-environment jsdom
/**
 * Start button split test on the lesson landing:
 * - a guest in the `signin` group gets "Start · quick sign-in with email",
 *   which opens the sign-in popup (Google or email); with email sign-in off
 *   it gets a Google sign-in link in place of Start instead;
 * - signed-in students and the `popup` group keep today's Start button, which
 *   opens the same popup for guests;
 * - every sign-in from the lesson returns to it with `?start=1`, and a
 *   signed-in student arriving that way goes straight into the lesson.
 */

import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const LESSON_PATH = '/courses/math/chapters/ch1/lessons/fractions'
const GOOGLE_LABEL = /Start.*quick sign-in with Google/
const EMAIL_START_LABEL = /Start.*quick sign-in with email/
const TRIGGER = { type: 'lesson', id: 'lesson-1' } as const

const mockTrackOnboardingStep = vi.hoisted(() => vi.fn())
const mockUseCurrentUser = vi.hoisted(() =>
  vi.fn(() => ({ user: null as { id: string } | null, isLoading: false })),
)
const mockSearch = vi.hoisted(() => ({ value: '' }))

vi.mock('@/client/utils/guest-session-beacon', () => ({
  trackOnboardingStep: mockTrackOnboardingStep,
}))
vi.mock('@/client/hooks/useCurrentUser', () => ({ useCurrentUser: mockUseCurrentUser }))
vi.mock('next/navigation', () => ({
  usePathname: () => LESSON_PATH,
  useSearchParams: () => new URLSearchParams(mockSearch.value),
}))
// The lesson views behind Start render nothing here; the landing disappearing is the signal.
vi.mock(
  '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/exercises/[exerciseSlug]/_components/ExerciseWorkspace',
  () => ({ ExerciseWorkspace: () => null }),
)
vi.mock(
  '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/DualModeLessonView',
  () => ({ DualModeLessonView: () => null }),
)
vi.mock('@/ui/web/chat', () => ({ ChatInterface: () => null }))
vi.mock('@/app/(frontend)/login/login_email-action', () => ({
  sendEmailCodeAction: vi.fn(),
  verifyEmailCodeAction: vi.fn(),
}))

import { LessonIntroPage } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/LessonIntroPage'
import { LessonLandingHero } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/LessonLanding'
import type { Lesson } from '@/infra/types/content'
import { EmailLoginProvider } from '@/ui/web/providers/EmailLoginProvider'
import { I18nProvider } from '@/ui/web/providers/I18n'
import enMessages from '../../../../src/i18n/en.json'

const googleHref = (returnTo: string) =>
  `/api/oauth/google?returnTo=${encodeURIComponent(returnTo)}`
/** Where every sign-in from the lesson returns. */
const LESSON_START_RETURN = `${LESSON_PATH}?start=1`

function withI18n(children: React.ReactNode, emailLoginEnabled = false) {
  return render(
    <I18nProvider locale="en" messages={enMessages}>
      <EmailLoginProvider enabled={emailLoginEnabled}>{children}</EmailLoginProvider>
    </I18nProvider>,
  )
}

function renderHero({
  withGoogle = false,
  withEmail = false,
  onStart = () => undefined,
}: {
  withGoogle?: boolean
  withEmail?: boolean
  onStart?: () => void
}) {
  return withI18n(
    <LessonLandingHero
      breadcrumb={[]}
      title="Fractions"
      description=""
      exerciseCount={0}
      visual={null}
      primaryLabel="Start"
      progressPercent={0}
      showRestart={false}
      onStart={onStart}
      onRestart={() => undefined}
      emailSignInStart={withEmail}
      googleSignInStart={withGoogle ? { returnTo: LESSON_PATH, trigger: TRIGGER } : null}
    />,
  )
}

const pdfOnlyPracticeLesson = {
  id: 'lesson-1',
  title: 'Fractions',
  type: 'practice',
  visibleRenderers: ['media'],
} as unknown as Lesson

function renderIntroPage({
  startWithGoogle,
  emailLoginEnabled = false,
}: {
  startWithGoogle: boolean
  emailLoginEnabled?: boolean
}) {
  return withI18n(
    <LessonIntroPage
      lesson={pdfOnlyPracticeLesson}
      blocks={[]}
      backUrl="/courses/math"
      showChat={false}
      lessonId="lesson-1"
      startWithGoogle={startWithGoogle}
    />,
    emailLoginEnabled,
  )
}

const googleLink = () => screen.queryByRole('link', { name: GOOGLE_LABEL })
const startButton = () => screen.queryByRole('button', { name: 'Start' })
const emailStartButton = () => screen.queryByRole('button', { name: EMAIL_START_LABEL })

function expectSignInPopup() {
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getByRole('link', { name: 'Continue with Google' }).getAttribute('href')).toBe(
    googleHref(LESSON_START_RETURN),
  )
  expect(dialog.getByRole('button', { name: 'Continue with email' })).toBeTruthy()
}

afterEach(() => {
  cleanup()
  mockSearch.value = ''
  mockTrackOnboardingStep.mockReset()
  mockUseCurrentUser.mockReset()
  mockUseCurrentUser.mockReturnValue({ user: null, isLoading: false })
})

describe('LessonLandingHero — sign-in start', () => {
  it('email: one Start button reading "quick sign-in with email", with no Google link', () => {
    const onStart = vi.fn()
    renderHero({ withEmail: true, onStart })
    expect(googleLink()).toBeNull()
    expect(screen.queryByRole('link')).toBeNull()

    fireEvent.click(emailStartButton()!)
    expect(onStart).toHaveBeenCalledTimes(1)
  })

  it('Google (email off): replaces Start with a Google sign-in link', () => {
    renderHero({ withGoogle: true })
    expect(googleLink()?.getAttribute('href')).toBe(googleHref(LESSON_PATH))
    expect(startButton()).toBeNull()
  })

  it('keeps today’s Start button without either', () => {
    renderHero({})
    expect(startButton()).not.toBeNull()
    expect(googleLink()).toBeNull()
    expect(emailStartButton()).toBeNull()
  })

  it('Google start records the sign-up prompt with the lesson trigger, then the click', () => {
    renderHero({ withGoogle: true })
    expect(mockTrackOnboardingStep).not.toHaveBeenCalled()
    fireEvent.click(googleLink()!)
    expect(mockTrackOnboardingStep.mock.calls).toEqual([
      ['signupPromptShown', TRIGGER],
      ['googleClicked'],
    ])
  })
})

describe('LessonIntroPage — signin group', () => {
  it('email on: the email Start opens the sign-in popup (Google or email)', () => {
    renderIntroPage({ startWithGoogle: true, emailLoginEnabled: true })
    expect(googleLink()).toBeNull()

    fireEvent.click(emailStartButton()!)
    expect(mockTrackOnboardingStep.mock.calls).toEqual([['signupPromptShown', TRIGGER]])
    expectSignInPopup()
  })

  it('email off: Start is Google sign-in, returning to start the lesson', () => {
    renderIntroPage({ startWithGoogle: true })
    expect(googleLink()?.getAttribute('href')).toBe(googleHref(LESSON_START_RETURN))
    expect(emailStartButton()).toBeNull()

    fireEvent.click(googleLink()!)
    expect(mockTrackOnboardingStep.mock.calls).toEqual([
      ['signupPromptShown', TRIGGER],
      ['googleClicked'],
    ])
  })

  it('never applies to a signed-in student', () => {
    mockUseCurrentUser.mockReturnValue({ user: { id: 'u1' }, isLoading: false })
    renderIntroPage({ startWithGoogle: true, emailLoginEnabled: true })
    expect(googleLink()).toBeNull()
    expect(emailStartButton()).toBeNull()
    expect(startButton()).not.toBeNull()
  })
})

describe('LessonIntroPage — popup group', () => {
  it('Start opens the same sign-in popup', () => {
    renderIntroPage({ startWithGoogle: false, emailLoginEnabled: true })
    expect(googleLink()).toBeNull()
    expect(emailStartButton()).toBeNull()

    fireEvent.click(startButton()!)
    expect(mockTrackOnboardingStep).toHaveBeenCalledWith('signupPromptShown', TRIGGER)
    expectSignInPopup()
  })
})

describe('LessonIntroPage — back from sign-in', () => {
  it('starts the lesson for a signed-in student arriving with ?start=1, and drops the param', () => {
    const replaceState = vi.spyOn(window.history, 'replaceState')
    mockSearch.value = 'start=1'
    mockUseCurrentUser.mockReturnValue({ user: { id: 'u1' }, isLoading: false })
    renderIntroPage({ startWithGoogle: false })

    // The landing (and its Start button) gives way to the lesson.
    expect(startButton()).toBeNull()
    expect(replaceState.mock.calls.at(-1)?.[2]).toBe(LESSON_PATH)
    replaceState.mockRestore()
  })

  it('shows the landing as usual without the param', () => {
    mockUseCurrentUser.mockReturnValue({ user: { id: 'u1' }, isLoading: false })
    renderIntroPage({ startWithGoogle: false })
    expect(startButton()).not.toBeNull()
  })

  it('waits for sign-in: a guest with ?start=1 still sees the landing', () => {
    mockSearch.value = 'start=1'
    renderIntroPage({ startWithGoogle: false })
    expect(startButton()).not.toBeNull()
  })
})
