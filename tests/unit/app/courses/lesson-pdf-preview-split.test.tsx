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
 * - the preview records `pdfPreviewSeen` / `pdfPreviewCardSeen` /
 *   `pdfPreviewTapped` / `pdfPreviewSignupClicked` (beacon + Mixpanel), never
 *   `signupPromptShown`, and the preview is not counted as a PDF view;
 * - guests' lesson pages are tagged in Mixpanel with their test groups.
 *
 * Mixpanel calls are checked through the real chain: the page emits system
 * events, the real analytics subscriber maps them, only the tracker is mocked.
 */

import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const LESSON_PATH = '/courses/math/chapters/ch1/lessons/fractions'
const LESSON_START_RETURN = `${LESSON_PATH}?start=1`
const TRIGGER = { type: 'lesson', id: 'lesson-1' } as const
const PREVIEW = { url: '/api/lessons/lesson-1/pdf-preview?v=pdf1-abc', totalPages: 13 }

const mockTrackOnboardingStep = vi.hoisted(() => vi.fn())
const mockAnalytics = vi.hoisted(() => ({
  track: vi.fn(),
  register: vi.fn(),
  identify: vi.fn(),
  alias: vi.fn(),
  reset: vi.fn(),
}))
const mockUseCurrentUser = vi.hoisted(() =>
  vi.fn(() => ({ user: null as { id: string } | null, isLoading: false })),
)

vi.mock('@/client/utils/guest-session-beacon', () => ({
  trackOnboardingStep: mockTrackOnboardingStep,
}))
vi.mock('@/client/hooks/useCurrentUser', () => ({ useCurrentUser: mockUseCurrentUser }))
vi.mock('@/infra/analytics/core/tracker', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/infra/analytics/core/tracker')>()),
  analytics: mockAnalytics,
}))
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
import { initAnalyticsSubscriber } from '@/infra/analytics/system-events-subscriber'
import { SYSTEM_EVENTS, systemEventBus } from '@/infra/system-events'
import type { GuestTestGroups } from '@/infra/analytics/guest-group-properties'
import type { Lesson } from '@/infra/types/content'
import type { GuestLessonFiles } from '@/server/services/lesson-pdf-preview'
import { EmailLoginProvider } from '@/ui/web/providers/EmailLoginProvider'
import { I18nProvider } from '@/ui/web/providers/I18n'
import enMessages from '../../../../src/i18n/en.json'

/** Stand-in IntersectionObserver whose callbacks the test fires by hand, per watched element. */
interface FakeObserverEntry {
  callback: IntersectionObserverCallback
  threshold: IntersectionObserverInit['threshold']
  targets: Element[]
  disconnected: boolean
}
const observers: FakeObserverEntry[] = []
class FakeIntersectionObserver {
  private readonly entry: FakeObserverEntry
  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.entry = { callback, threshold: options?.threshold, targets: [], disconnected: false }
    observers.push(this.entry)
  }
  observe(target: Element) {
    this.entry.targets.push(target)
  }
  disconnect() {
    this.entry.disconnected = true
  }
}
function scrollIntoView(element: Element, isIntersecting = true) {
  act(() => {
    for (const observer of observers.filter((o) => !o.disconnected)) {
      if (!observer.targets.includes(element)) continue
      observer.callback(
        [{ isIntersecting, target: element } as unknown as IntersectionObserverEntry],
        observer as unknown as IntersectionObserver,
      )
    }
  })
}
const watchedElements = () => observers.flatMap((o) => o.targets)
const thresholdFor = (element: Element) =>
  observers.find((o) => o.targets.includes(element))?.threshold
const scrollPreviewIntoView = (isIntersecting = true) =>
  scrollIntoView(previewRegion()!, isIntersecting)
const scrollCardIntoView = () => scrollIntoView(signUpCard())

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
  guestGroups = null,
}: {
  guestFiles: GuestLessonFiles | null
  startWithGoogle?: boolean
  guestGroups?: GuestTestGroups | null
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
          guestGroups={guestGroups}
        />
      </EmailLoginProvider>
    </I18nProvider>,
  )
}

const page1 = (preview = PREVIEW): GuestLessonFiles => ({ pdfCount: 1, preview })
const NONE: GuestLessonFiles = { pdfCount: 1, preview: null }
const previewRegion = () => screen.queryByRole('region', { name: 'Page 1 of the worksheet' })
const card = () => within(previewRegion()!)
const pageOne = () => screen.getByTestId('lesson-pdf-preview-page')
const signUpCard = () =>
  screen.getByText('Sign up for free and pick up where you left off').closest('.rounded-xl')!
/** The guest lesson / PDF-preview events that reached the tracker. */
const mixpanelEvents = () =>
  mockAnalytics.track.mock.calls.filter(([event]) =>
    /^(guest_lesson_viewed|pdf_preview_)/.test(String(event)),
  )
let stopSubscriber: () => void = () => undefined
const startButton = () => screen.queryByRole('button', { name: 'Start' })
const description = () => screen.queryByText('Add fractions with a common denominator.')

beforeEach(() => {
  stopSubscriber = initAnalyticsSubscriber()
  observers.length = 0
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
})

afterEach(() => {
  stopSubscriber()
  cleanup()
  vi.useRealTimers()
  mockAnalytics.track.mockReset()
  mockAnalytics.register.mockReset()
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
    expect(watchedElements()).toEqual([])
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

describe('LessonIntroPage — page1 behaviour on the preview', () => {
  const touch = (x: number, y: number) => ({ touches: [{ clientX: x, clientY: y }] })

  it('records pdfPreviewCardSeen from the card itself, not from page 1', () => {
    renderIntroPage({ guestFiles: page1() })
    expect(watchedElements()).toContain(signUpCard())
    expect(watchedElements()).not.toContain(pageOne())
    // Most of the card, not the top edge that already peeks in on a phone.
    expect(thresholdFor(signUpCard())).toBe(0.75)
    expect(thresholdFor(previewRegion()!)).toBe(0.25)

    scrollPreviewIntoView()
    expect(mockTrackOnboardingStep.mock.calls).toEqual([['pdfPreviewSeen', TRIGGER]])

    scrollCardIntoView()
    scrollCardIntoView()
    expect(mockTrackOnboardingStep.mock.calls).toEqual([
      ['pdfPreviewSeen', TRIGGER],
      ['pdfPreviewCardSeen', TRIGGER],
    ])
  })

  it.each([
    ['a tap or click', 'click', () => fireEvent.click(pageOne())],
    ['a right-click or Android long-press', 'contextmenu', () => fireEvent.contextMenu(pageOne())],
  ])('records %s on page 1 as pdfPreviewTapped, once', (_label, gesture, tryPage) => {
    renderIntroPage({ guestFiles: page1() })
    tryPage()
    tryPage()
    fireEvent.click(pageOne())
    expect(mockTrackOnboardingStep.mock.calls).toEqual([['pdfPreviewTapped', TRIGGER]])
    expect(mixpanelEvents()).toEqual([['pdf_preview_tapped', { lesson_id: 'lesson-1', gesture }]])
  })

  it('records an iPhone long-press (a touch held still ~500ms) as pdfPreviewTapped, once', () => {
    renderIntroPage({ guestFiles: page1() })
    vi.useFakeTimers()
    fireEvent.touchStart(pageOne(), touch(100, 100))
    vi.advanceTimersByTime(499)
    expect(mockTrackOnboardingStep).not.toHaveBeenCalled()

    fireEvent.touchMove(pageOne(), touch(104, 103))
    vi.advanceTimersByTime(1)
    fireEvent.touchEnd(pageOne())
    fireEvent.touchStart(pageOne(), touch(100, 100))
    vi.advanceTimersByTime(600)
    expect(mockTrackOnboardingStep.mock.calls).toEqual([['pdfPreviewTapped', TRIGGER]])
    expect(mixpanelEvents()).toEqual([
      ['pdf_preview_tapped', { lesson_id: 'lesson-1', gesture: 'hold' }],
    ])
  })

  it('does not count a swipe that scrolls the page, or a short moving touch', () => {
    renderIntroPage({ guestFiles: page1() })
    vi.useFakeTimers()
    fireEvent.touchStart(pageOne(), touch(100, 300))
    fireEvent.touchMove(pageOne(), touch(100, 260))
    vi.advanceTimersByTime(800)
    fireEvent.touchEnd(pageOne())

    fireEvent.touchStart(pageOne(), touch(100, 100))
    vi.advanceTimersByTime(150)
    fireEvent.touchMove(pageOne(), touch(115, 100))
    fireEvent.touchEnd(pageOne())
    vi.advanceTimersByTime(800)

    expect(mockTrackOnboardingStep).not.toHaveBeenCalled()
    expect(mixpanelEvents()).toEqual([])
  })

  it('does not count a touch lifted before the hold time', () => {
    renderIntroPage({ guestFiles: page1() })
    vi.useFakeTimers()
    fireEvent.touchStart(pageOne(), touch(100, 100))
    vi.advanceTimersByTime(300)
    fireEvent.touchEnd(pageOne())
    vi.advanceTimersByTime(800)
    expect(mockTrackOnboardingStep).not.toHaveBeenCalled()
  })

  it('sends every preview step to Mixpanel too, with the lesson id', () => {
    renderIntroPage({ guestFiles: page1() })
    scrollPreviewIntoView()
    scrollCardIntoView()
    fireEvent.click(pageOne())
    fireEvent.click(card().getByRole('button', { name: 'Continue with email' }))
    expect(mixpanelEvents()).toEqual([
      ['pdf_preview_seen', { lesson_id: 'lesson-1' }],
      ['pdf_preview_card_seen', { lesson_id: 'lesson-1' }],
      ['pdf_preview_tapped', { lesson_id: 'lesson-1', gesture: 'click' }],
      ['pdf_preview_signup_clicked', { lesson_id: 'lesson-1' }],
    ])
  })
})

describe('LessonIntroPage — Mixpanel test groups for guests', () => {
  const BOTH: GuestTestGroups = { startButton: 'popup', pdfPreview: 'page1' }

  it('registers the groups as super properties and tracks guest_lesson_viewed, once', () => {
    const { rerender } = renderIntroPage({ guestFiles: page1(), guestGroups: BOTH })
    rerender(
      <I18nProvider locale="en" messages={enMessages}>
        <EmailLoginProvider enabled>
          <LessonIntroPage
            lesson={pdfOnlyLesson}
            blocks={[]}
            backUrl="/courses/math"
            showChat={false}
            lessonId="lesson-1"
            guestFiles={page1()}
            guestGroups={{ ...BOTH }}
          />
        </EmailLoginProvider>
      </I18nProvider>,
    )
    expect(mockAnalytics.register.mock.calls).toEqual([
      [{ start_button_group: 'popup', pdf_preview_group: 'page1' }],
    ])
    expect(mixpanelEvents()).toEqual([
      [
        'guest_lesson_viewed',
        {
          lesson_id: 'lesson-1',
          start_button_group: 'popup',
          pdf_preview_group: 'page1',
          has_pdf_preview: true,
        },
      ],
    ])
  })

  it('none group: the group is sent and has_pdf_preview is false', () => {
    renderIntroPage({
      guestFiles: NONE,
      guestGroups: { startButton: 'signin', pdfPreview: 'none' },
    })
    expect(mixpanelEvents()).toEqual([
      [
        'guest_lesson_viewed',
        {
          lesson_id: 'lesson-1',
          start_button_group: 'signin',
          pdf_preview_group: 'none',
          has_pdf_preview: false,
        },
      ],
    ])
  })

  it('leaves out a test the guest is not in, rather than sending null', () => {
    renderIntroPage({ guestFiles: NONE, guestGroups: { startButton: 'popup', pdfPreview: null } })
    expect(mockAnalytics.register.mock.calls).toEqual([[{ start_button_group: 'popup' }]])
    const [[, properties]] = mixpanelEvents() as [[string, Record<string, unknown>]]
    expect(properties).not.toHaveProperty('pdf_preview_group')

    cleanup()
    mockAnalytics.register.mockReset()
    mockAnalytics.track.mockReset()
    renderIntroPage({ guestFiles: NONE, guestGroups: { startButton: null, pdfPreview: null } })
    expect(mockAnalytics.register).not.toHaveBeenCalled()
    expect(mixpanelEvents()).toEqual([
      ['guest_lesson_viewed', { lesson_id: 'lesson-1', has_pdf_preview: false }],
    ])
  })

  it('never tags a signed-in student', () => {
    mockUseCurrentUser.mockReturnValue({ user: { id: 'u1' }, isLoading: false })
    renderIntroPage({ guestFiles: null, guestGroups: null })
    expect(mockAnalytics.register).not.toHaveBeenCalled()
    expect(mixpanelEvents()).toEqual([])
  })

  it('tags a guest render on mount, before the client auth check and the preview events', () => {
    mockUseCurrentUser.mockReturnValue({ user: null, isLoading: true })
    renderIntroPage({ guestFiles: page1(), guestGroups: BOTH })
    expect(mockAnalytics.register).toHaveBeenCalledTimes(1)
    expect(mixpanelEvents().map(([event]) => event)).toEqual(['guest_lesson_viewed'])

    mockUseCurrentUser.mockReturnValue({ user: null, isLoading: false })
    scrollPreviewIntoView()
    const seenCall = mockAnalytics.track.mock.calls.findIndex(
      ([event]) => event === 'pdf_preview_seen',
    )
    expect(mockAnalytics.register.mock.invocationCallOrder[0]).toBeLessThan(
      mockAnalytics.track.mock.invocationCallOrder[seenCall]!,
    )
  })
})
