// @vitest-environment jsdom

/**
 * The course page's full lesson list and Admin's yearly plan
 * (lesson.recommendedTiming):
 * - each planned lesson's row shows its month + week, in the primary color
 *   during that week
 * - a "this month's lessons" pill appears only when a lesson in the list is
 *   planned for the current month (never in July / August), and narrows the
 *   list to those lessons, opening their chapters
 */

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/client/hooks/useProgressMap', () => ({
  useProgressMap: () => ({ progressMap: {}, statusMap: {}, isLoading: false }),
}))

const TEMPLATES: Record<string, string> = { roadmapLessonTiming: '{month}, week {week}' }
vi.mock('@/ui/web/providers/I18n', () => ({
  useTranslations: () => (key: string) => TEMPLATES[key] ?? key,
  useLocale: () => 'en',
}))

import { LessonListTab } from '@/app/(frontend)/courses/[courseSlug]/_components/LessonListTab'
import type { Chapter, Lesson } from '@/infra/types/content'

const lesson = (
  id: string,
  chapter: string,
  order: number,
  recommendedTiming?: Lesson['recommendedTiming'],
): Lesson => ({
  id,
  slug: id,
  title: id,
  chapter,
  type: 'learning',
  order,
  status: 'published',
  isActive: true,
  recommendedTiming,
})

const lessons: Lesson[] = [
  lesson('december-week-4', 'chapter-1', 1, { month: '12', week: '4', weekIndex: 16 }),
  lesson('unplanned', 'chapter-1', 2),
  lesson('december-week-1', 'chapter-2', 3, { month: '12', week: '1', weekIndex: 13 }),
  lesson('january-week-2', 'chapter-2', 4, { month: '1', week: '2', weekIndex: 18 }),
]

const chapters: Chapter[] = [
  { id: 'chapter-1', title: 'Chapter 1', slug: 'chapter-1' },
  { id: 'chapter-2', title: 'Chapter 2', slug: 'chapter-2' },
]

const THIS_MONTH = { name: 'roadmapFilterThisMonth' }

function renderOn(date: Date, list: Lesson[] = lessons) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(date)
  return render(
    <LessonListTab
      lessons={list}
      chapters={chapters}
      courseSlug="grade-9"
      gradeLevel="grade-9"
      lessonType="learning"
    />,
  )
}

const visibleTitles = () =>
  screen.getAllByTestId('course-lesson-row').map((row) => row.querySelector('h4')?.textContent)

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('LessonListTab — yearly plan timing', () => {
  it("shows each planned lesson's month and week, highlighted during that week", async () => {
    renderOn(new Date(2026, 11, 24))

    await screen.findByText('december-week-4')
    const labels = screen.getAllByTestId('lesson-row-timing')
    // Chapter 1 is open: only its planned lesson carries a label.
    expect(labels.map((l) => l.textContent)).toEqual(['December, week 4'])
    expect(labels[0].className).toContain('text-primary')
  })

  it("narrows the list to this month's lessons and opens their chapters", async () => {
    renderOn(new Date(2026, 11, 24))
    await screen.findByText('december-week-4')
    expect(visibleTitles()).toEqual(['december-week-4', 'unplanned'])

    fireEvent.click(screen.getByRole('button', THIS_MONTH))

    expect(screen.getByRole('button', THIS_MONTH).getAttribute('aria-pressed')).toBe('true')
    expect(visibleTitles()).toEqual(['december-week-4', 'december-week-1'])
    const earlier = screen.getByText('December, week 1')
    expect(earlier.className).toContain('text-muted-foreground')
  })

  it('hides the pill when no lesson in the list is planned for this month', async () => {
    renderOn(new Date(2027, 2, 10))
    await screen.findByText('december-week-4')
    expect(screen.queryByRole('button', THIS_MONTH)).toBeNull()
  })

  it('hides the pill in July and August but keeps the labels', async () => {
    renderOn(new Date(2027, 6, 15))
    await screen.findByText('december-week-4')
    expect(screen.queryByRole('button', THIS_MONTH)).toBeNull()
    expect(screen.getByTestId('lesson-row-timing').className).toContain('text-muted-foreground')
  })

  it('renders no labels or pill while the plan is empty', async () => {
    renderOn(
      new Date(2026, 11, 24),
      lessons.map(({ recommendedTiming: _unused, ...rest }) => rest),
    )
    await screen.findByText('december-week-4')
    expect(screen.queryAllByTestId('lesson-row-timing')).toHaveLength(0)
    expect(screen.queryByRole('button', THIS_MONTH)).toBeNull()
  })
})
