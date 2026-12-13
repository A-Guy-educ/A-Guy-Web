// @vitest-environment jsdom
/**
 * Start button split test on the lesson landing:
 * - a guest in the `signin` group gets a Google sign-in link in place of
 *   Start; signed-in students and the `popup` group keep today's button;
 * - that one click records `signupPromptShown` (lesson trigger) first, then
 *   `googleClicked`, and returns to the lesson like the popup does;
 * - nothing is recorded when the button merely renders;
 * - with email sign-in on, both groups reach email through the same popup:
 *   Start opens it in `popup`, "Sign up with email" opens it in `signin`.
 */

import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const LESSON_PATH = '/courses/math/chapters/ch1/lessons/fractions'
const GOOGLE_LABEL = /Start.*quick sign-in with Google/

const mockTrackOnboardingStep = vi.hoisted(() => vi.fn())
const mockUseCurrentUser = vi.hoisted(() =>
  vi.fn(() => ({ user: null as { id: string } | null, isLoading: false })),
)

vi.mock('@/client/utils/guest-session-beacon', () => ({
  trackOnboardingStep: mockTrackOnboardingStep,
}))
vi.mock('@/client/hooks/useCurrentUser', () => ({ useCurrentUser: mockUseCurrentUser }))
vi.mock('next/navigation', () => ({
  usePathname: () => LESSON_PATH,
  useSearchParams: () => new URLSearchParams(),
}))
// The lesson views behind Start are never reached from the landing in these tests.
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

const GOOGLE_HREF = `/api/oauth/google?returnTo=${encodeURIComponent(LESSON_PATH)}`

function withI18n(children: React.ReactNode, emailLoginEnabled = false) {
  return render(
    <I18nProvider locale="en" messages={enMessages}>
      <EmailLoginProvider enabled={emailLoginEnabled}>{children}</EmailLoginProvider>
    </I18nProvider>,
  )
}

function renderHero({
  withGoogle,
  emailLoginEnabled = false,
  onEmailSignUp,
}: {
  withGoogle: boolean
  emailLoginEnabled?: boolean
  onEmailSignUp?: () => void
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
      onStart={() => undefined}
      onRestart={() => undefined}
      googleSignInStart={
        withGoogle ? { returnTo: LESSON_PATH, trigger: { type: 'lesson', id: 'lesson-1' } } : null
      }
      onEmailSignUp={onEmailSignUp}
    />,
    emailLoginEnabled,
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
const emailSignUpButton = () => screen.queryByRole('button', { name: 'Sign up with email' })

afterEach(() => {
  cleanup()
  mockTrackOnboardingStep.mockReset()
  mockUseCurrentUser.mockReset()
  mockUseCurrentUser.mockReturnValue({ user: null, isLoading: false })
})

describe('LessonLandingHero — Google sign-in start', () => {
  it('replaces Start with a Google sign-in link back to the lesson', () => {
    renderHero({ withGoogle: true })
    expect(googleLink()?.getAttribute('href')).toBe(GOOGLE_HREF)
    expect(startButton()).toBeNull()
  })

  it('keeps today’s Start button without it', () => {
    renderHero({ withGoogle: false })
    expect(startButton()).not.toBeNull()
    expect(googleLink()).toBeNull()
  })

  it('records the sign-up prompt with the lesson trigger first, then the Google click', () => {
    renderHero({ withGoogle: true })
    fireEvent.click(googleLink()!)
    expect(mockTrackOnboardingStep.mock.calls).toEqual([
      ['signupPromptShown', { type: 'lesson', id: 'lesson-1' }],
      ['googleClicked'],
    ])
  })

  it('records nothing when the button merely renders', () => {
    renderHero({ withGoogle: true })
    expect(mockTrackOnboardingStep).not.toHaveBeenCalled()
  })
})

describe('LessonIntroPage — who gets the Google start', () => {
  it('gives it to a guest in the signin group, on a PDF-only practice lesson too', () => {
    renderIntroPage({ startWithGoogle: true })
    expect(googleLink()?.getAttribute('href')).toBe(GOOGLE_HREF)
    expect(startButton()).toBeNull()

    fireEvent.click(googleLink()!)
    expect(mockTrackOnboardingStep.mock.calls).toEqual([
      ['signupPromptShown', { type: 'lesson', id: 'lesson-1' }],
      ['googleClicked'],
    ])
  })

  it('never gives it to a signed-in student', () => {
    mockUseCurrentUser.mockReturnValue({ user: { id: 'u1' }, isLoading: false })
    renderIntroPage({ startWithGoogle: true })
    expect(googleLink()).toBeNull()
    expect(startButton()).not.toBeNull()
  })

  it('keeps the popup for a guest in the popup group', () => {
    renderIntroPage({ startWithGoogle: false })
    expect(googleLink()).toBeNull()

    fireEvent.click(startButton()!)
    expect(mockTrackOnboardingStep).toHaveBeenCalledWith('signupPromptShown', {
      type: 'lesson',
      id: 'lesson-1',
    })
    expect(screen.getByRole('dialog')).toBeTruthy()
  })
})

describe('Email sign-up on the lesson (email login on)', () => {
  it('puts "Sign up with email" beside the Google Start, which opens the popup', () => {
    const onEmailSignUp = vi.fn()
    renderHero({ withGoogle: true, emailLoginEnabled: true, onEmailSignUp })
    expect(googleLink()).not.toBeNull()

    fireEvent.click(emailSignUpButton()!)
    expect(onEmailSignUp).toHaveBeenCalledTimes(1)
  })

  it('has no email button while email login is off', () => {
    renderHero({ withGoogle: true, emailLoginEnabled: false, onEmailSignUp: vi.fn() })
    expect(emailSignUpButton()).toBeNull()
  })

  it('has no email button for the popup group (Start opens the popup there)', () => {
    renderHero({ withGoogle: false, emailLoginEnabled: true, onEmailSignUp: vi.fn() })
    expect(emailSignUpButton()).toBeNull()
  })

  it('signin group: the email button opens the same popup, with Google and email', () => {
    renderIntroPage({ startWithGoogle: true, emailLoginEnabled: true })
    fireEvent.click(emailSignUpButton()!)

    expect(mockTrackOnboardingStep.mock.calls).toEqual([
      ['signupPromptShown', { type: 'lesson', id: 'lesson-1' }],
    ])
    const dialog = within(screen.getByRole('dialog'))
    expect(dialog.getByRole('link', { name: 'Continue with Google' }).getAttribute('href')).toBe(
      GOOGLE_HREF,
    )
    expect(dialog.getByRole('button', { name: 'Continue with email' })).toBeTruthy()
  })

  it('popup group: Start opens the popup with Google and email', () => {
    renderIntroPage({ startWithGoogle: false, emailLoginEnabled: true })
    expect(emailSignUpButton()).toBeNull()
    fireEvent.click(startButton()!)

    const dialog = within(screen.getByRole('dialog'))
    expect(dialog.getByRole('link', { name: 'Continue with Google' })).toBeTruthy()
    expect(dialog.getByRole('button', { name: 'Continue with email' })).toBeTruthy()
  })
})
