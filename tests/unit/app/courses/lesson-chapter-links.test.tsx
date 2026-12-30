// @vitest-environment jsdom
/**
 * The chapter's other lessons at the end of the lesson landing: real links with
 * the lesson titles, the same in both PDF-preview groups.
 */

import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/client/utils/guest-session-beacon', () => ({ trackOnboardingStep: vi.fn() }))
vi.mock('@/client/hooks/useCurrentUser', () => ({
  useCurrentUser: () => ({ user: null, isLoading: false }),
}))
vi.mock('next/navigation', () => ({
  usePathname: () => '/courses/math/chapters/ch1/lessons/fractions',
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
vi.mock(
  '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/LessonPdfPreview',
  () => ({ LessonPdfPreview: () => <div data-testid="pdf-preview" /> }),
)
vi.mock('@/ui/web/chat', () => ({ ChatInterface: () => null }))
vi.mock('@/app/(frontend)/login/login_email-action', () => ({
  sendEmailCodeAction: vi.fn(),
  verifyEmailCodeAction: vi.fn(),
}))

import { LessonIntroPage } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/LessonIntroPage'
import type { Lesson } from '@/infra/types/content'
import type { ChapterLessonLink } from '@/lib/lessons/chapterLessonLinks'
import type { GuestLessonFiles } from '@/server/services/lesson-pdf-preview'
import { I18nProvider } from '@/ui/web/providers/I18n'
import enMessages from '../../../../src/i18n/en.json'

const lesson = { id: 'l1', title: 'Fractions', type: 'learning' } as Lesson
const CHAPTER_LESSONS: ChapterLessonLink[] = [
  { id: 'l2', title: 'Decimals', href: '/courses/math/chapters/ch1/lessons/decimals' },
  { id: 'l3', title: 'Percentages', href: '/courses/math/chapters/ch1/lessons/percentages' },
]
const NO_PREVIEW: GuestLessonFiles = { pdfCount: 1, preview: null }
const PAGE_ONE: GuestLessonFiles = {
  pdfCount: 1,
  preview: { url: '/api/lessons/l1/pdf-preview?v=1', totalPages: 5 },
}

function renderLanding(guestFiles: GuestLessonFiles, chapterLessons = CHAPTER_LESSONS) {
  render(
    <I18nProvider locale="en" messages={enMessages}>
      <LessonIntroPage
        lesson={lesson}
        blocks={[]}
        backUrl="/courses/math"
        showChat={false}
        lessonId="l1"
        guestFiles={guestFiles}
        chapterLessons={chapterLessons}
      />
    </I18nProvider>,
  )
}
const section = () => screen.queryByRole('region', { name: 'More lessons in this chapter' })
const links = () =>
  within(section()!)
    .getAllByRole('link')
    .map((link) => [link.textContent, link.getAttribute('href')])

afterEach(cleanup)

describe("the chapter's other lessons on the lesson landing", () => {
  it.each([
    ['none', NO_PREVIEW, false],
    ['page1', PAGE_ONE, true],
  ] as const)('are linked by title in the %s group', (_group, guestFiles, hasPreview) => {
    renderLanding(guestFiles)
    expect(screen.queryByTestId('pdf-preview') !== null).toBe(hasPreview)
    expect(links()).toEqual(CHAPTER_LESSONS.map(({ title, href }) => [title, href]))
  })

  it('are left out when the chapter has no other lesson', () => {
    renderLanding(NO_PREVIEW, [])
    expect(section()).toBeNull()
  })
})
