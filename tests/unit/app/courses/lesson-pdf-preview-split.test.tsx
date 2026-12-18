// @vitest-environment jsdom
/**
 * PDF preview split test on the lesson landing:
 * - a guest in the `page1` group gets the intro cut down to the title and
 *   Start, then page 1 of the lesson PDF (the server-cut one-page file) in the
 *   lesson's viewer, and under it a card: "N more pages", Google + email
 *   sign-in, returning to the lesson with `?start=1`;
 * - the `none` group, lessons with nothing to preview, and signed-in students
 *   see today's page;
 * - Start stays exactly as it is, still following the start-button group;
 * - the card records `pdfPreviewSeen` / `pdfPreviewSignupClicked`, never
 *   `signupPromptShown`, and the preview is not counted as a PDF view.
 */

import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const LESSON_PATH = '/courses/math/chapters/ch1/lessons/fractions'
const LESSON_START_RETURN = `${LESSON_PATH}?start=1`
const TRIGGER = { type: 'lesson', id: 'lesson-1' } as const
const PREVIEW = { url: '/api/lessons/lesson-1/pdf-preview?v=pdf1-abc', totalPages: 13 }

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
  useSearchParams: () => new URLSearchParams(''),
}))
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
import { SYSTEM_EVENTS, systemEventBus } from '@/infra/system-events'
import type { Lesson } from '@/infra/types/content'
import type { GuestLessonFiles } from '@/server/services/lesson-pdf-preview'
import { EmailLoginProvider } from '@/ui/web/providers/EmailLoginProvider'
import { I18nProvider } from '@/ui/web/providers/I18n'
import enMessages from '../../../../src/i18n/en.json'

/** Stand-in IntersectionObserver whose callbacks the test fires by hand. */
const observers: Array<{ callback: IntersectionObserverCallback; disconnected: boolean }> = []
class FakeIntersectionObserver {
  private readonly entry: { callback: IntersectionObserverCallback; disconnected: boolean }
  constructor(callback: IntersectionObserverCallback) {
    this.entry = { callback, disconnected: false }
    observers.push(this.entry)
  }
  observe() {}
  disconnect() {
    this.entry.disconnected = true
  }
}
function scrollPreviewIntoView(isIntersecting = true) {
  act(() => {
    for (const observer of observers.filter((o) => !o.disconnected)) {
      observer.callback(
        [{ isIntersecting } as IntersectionObserverEntry],
        observer as unknown as IntersectionObserver,
      )
    }
  })
}

const pdfOnlyLesson = {
  id: 'lesson-1',
  title: 'Fractions',
  description: 'Add fractions with a common denominator.',
  type: 'learning',
  visibleRenderers: ['media'],
} as unknown as Lesson

function renderIntroPage({
  guestFiles,
  startWithGoogle = false,
}: {
  guestFiles: GuestLessonFiles | null
  startWithGoogle?: boolean
}) {
  return render(
    <I18nProvider locale="en" messages={enMessages}>
      <EmailLoginProvider enabled>
        <LessonIntroPage
          lesson={pdfOnlyLesson}
          blocks={[]}
          backUrl="/courses/math"
          showChat={false}
          lessonId="lesson-1"
          guestFiles={guestFiles}
          startWithGoogle={startWithGoogle}
        />
      </EmailLoginProvider>
    </I18nProvider>,
  )
}

const page1 = (preview = PREVIEW): GuestLessonFiles => ({ pdfCount: 1, preview })
const NONE: GuestLessonFiles = { pdfCount: 1, preview: null }
const previewRegion = () => screen.queryByRole('region', { name: 'Page 1 of the worksheet' })
const card = () => within(previewRegion()!)
const startButton = () => screen.queryByRole('button', { name: 'Start' })
const description = () => screen.queryByText('Add fractions with a common denominator.')

beforeEach(() => {
  observers.length = 0
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  mockTrackOnboardingStep.mockReset()
  mockUseCurrentUser.mockReset()
  mockUseCurrentUser.mockReturnValue({ user: null, isLoading: false })
})

describe('LessonIntroPage — page1 group', () => {
  it('cuts the intro down to the title and Start, above the preview', () => {
    renderIntroPage({ guestFiles: page1() })
    const title = screen.getByRole('heading', { level: 1, name: 'Fractions' })
    expect(title.closest('section')?.querySelectorAll('button, a')).toHaveLength(1)
    expect(within(title.closest('section')!).getByRole('button', { name: 'Start' })).toBeTruthy()
    expect(description()).toBeNull()
    expect(
      title.compareDocumentPosition(previewRegion()!) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('shows page 1 in the lesson viewer, from the one-page file only', () => {
    renderIntroPage({ guestFiles: page1() })
    const iframe = previewRegion()!.querySelector('iframe')
    expect(iframe?.getAttribute('src')).toContain(
      `/api/pdfjs-viewer?file=${encodeURIComponent(PREVIEW.url)}`,
    )
    expect(document.body.innerHTML).not.toContain('/api/media/file')
  })

  it('puts the sign-up card under it: pages left, Google + email, back into the lesson', () => {
    renderIntroPage({ guestFiles: page1() })
    expect(card().getByText('There are 12 more pages in this worksheet')).toBeTruthy()
    expect(card().getByText('Sign up for free and pick up where you left off')).toBeTruthy()
    expect(card().getByRole('link', { name: 'Continue with Google' }).getAttribute('href')).toBe(
      `/api/oauth/google?returnTo=${encodeURIComponent(LESSON_START_RETURN)}`,
    )
    expect(card().getByRole('button', { name: 'Continue with email' })).toBeTruthy()
  })

  it('says "one more page" for a two-page worksheet', () => {
    renderIntroPage({ guestFiles: page1({ ...PREVIEW, totalPages: 2 }) })
    expect(card().getByText('There is one more page in this worksheet')).toBeTruthy()
  })

  it('records pdfPreviewSeen once, when the preview is on screen', () => {
    renderIntroPage({ guestFiles: page1() })
    scrollPreviewIntoView(false)
    expect(mockTrackOnboardingStep).not.toHaveBeenCalled()

    scrollPreviewIntoView()
    scrollPreviewIntoView()
    expect(mockTrackOnboardingStep.mock.calls).toEqual([['pdfPreviewSeen', TRIGGER]])
  })

  it('records the card click before Google’s own step, and no sign-up prompt', () => {
    renderIntroPage({ guestFiles: page1() })
    fireEvent.click(card().getByRole('link', { name: 'Continue with Google' }))
    expect(mockTrackOnboardingStep.mock.calls).toEqual([
      ['pdfPreviewSignupClicked', TRIGGER],
      ['googleClicked'],
    ])
  })

  it('records the card click before emailChosen, and no sign-up prompt', () => {
    renderIntroPage({ guestFiles: page1() })
    fireEvent.click(card().getByRole('button', { name: 'Continue with email' }))
    expect(mockTrackOnboardingStep.mock.calls).toEqual([
      ['pdfPreviewSignupClicked', TRIGGER],
      ['emailChosen', TRIGGER],
    ])
  })

  it('leaves Start as it is: the popup, with today’s sign-up prompt', () => {
    renderIntroPage({ guestFiles: page1() })
    fireEvent.click(startButton()!)
    expect(mockTrackOnboardingStep.mock.calls).toEqual([['signupPromptShown', TRIGGER]])
    expect(screen.getByRole('dialog')).toBeTruthy()
  })

  it('still follows the start-button group', () => {
    renderIntroPage({ guestFiles: page1(), startWithGoogle: true })
    expect(startButton()).toBeNull()
    expect(screen.getByRole('button', { name: /Start.*quick sign-in with email/ })).toBeTruthy()
    expect(previewRegion()).not.toBeNull()
  })

  it('does not count the preview as a lesson PDF view', () => {
    const emit = vi.spyOn(systemEventBus, 'emit')
    renderIntroPage({ guestFiles: page1() })
    expect(emit.mock.calls.map(([event]) => event)).not.toContain(SYSTEM_EVENTS.PDF_VIEWED)
  })
})

describe('LessonIntroPage — none group and everyone else', () => {
  it('none: today’s page, no PDF at all', () => {
    renderIntroPage({ guestFiles: NONE })
    expect(previewRegion()).toBeNull()
    expect(description()).not.toBeNull()
    expect(document.querySelector('iframe')).toBeNull()
    expect(startButton()).not.toBeNull()
    scrollPreviewIntoView()
    expect(mockTrackOnboardingStep).not.toHaveBeenCalled()
  })

  it('never shows the preview to a signed-in student', () => {
    mockUseCurrentUser.mockReturnValue({ user: { id: 'u1' }, isLoading: false })
    renderIntroPage({ guestFiles: null })
    expect(previewRegion()).toBeNull()
  })

  it('a guest render whose visitor signed in since reloads into the lesson on Start', () => {
    const assign = vi.fn()
    vi.stubGlobal('location', { ...window.location, assign })
    mockUseCurrentUser.mockReturnValue({ user: { id: 'u1' }, isLoading: false })
    renderIntroPage({ guestFiles: page1() })
    expect(previewRegion()).toBeNull()

    fireEvent.click(startButton()!)
    expect(assign).toHaveBeenCalledWith(LESSON_START_RETURN)
  })
})
