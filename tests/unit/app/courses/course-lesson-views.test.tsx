// @vitest-environment jsdom
/**
 * The course page's lesson views (course-date demo): the teacher's picks, by date,
 * by topic, "show more", and the chat box's lesson search.
 */
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CourseClassLessons } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/CourseClassLessons'
import { CourseLessonViews } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/CourseLessonViews'
import { CourseNextUp } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/CourseNextUp'
import type { LessonSearchNode } from '@/app/(frontend)/courses/[courseSlug]/_components/LessonListTab/lessonRoadmapTypes'
import type { Lesson } from '@/infra/types/content'
import { I18nProvider } from '@/ui/web/providers/I18n'

import heMessages from '../../../../src/i18n/he.json'

vi.mock('@/infra/loading/components/SystemLink', () => ({
  SystemLink: ({
    href,
    children,
    className,
  }: {
    href: string
    children: React.ReactNode
    className?: string
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}))

const MONTHS = ['9', '10', '11', '12', '1', '2', '3', '4', '5', '6']

/** A lesson planned for `week` (1–40) of the school year. */
function node(
  id: string,
  title: string,
  week: number | null,
  patch: Partial<Lesson> = {},
  lessonType: LessonSearchNode['lessonType'] = 'learning',
): LessonSearchNode {
  const recommendedTiming =
    week === null
      ? null
      : { month: MONTHS[Math.floor((week - 1) / 4)], week: String(((week - 1) % 4) + 1) }
  return {
    lesson: { id, title, slug: id, recommendedTiming, ...patch },
    chapterSlug: patch.parentTopic === 'geometry' ? 'quads' : 'equations',
    chapterTitle: patch.parentTopic === 'geometry' ? 'מרובעים' : 'משוואות',
    displayIndex: 1,
    lessonType,
  }
}

const algebra = (id: string, title: string, week: number) =>
  node(id, title, week, { parentTopic: 'algebra', subtopic: id })
const geometry = (
  id: string,
  title: string,
  week: number,
  type: 'learning' | 'practice' = 'learning',
) =>
  node(
    id,
    title,
    week,
    { parentTopic: 'geometry', subtopic: 'TRAPEZOID', searchAliases: ['טרפז'] },
    type,
  )

const LESSONS: LessonSearchNode[] = [
  algebra('a1', 'משוואות א', 13),
  algebra('a2', 'משוואות ב', 14),
  algebra('a3', 'משוואות ג', 15),
  algebra('a4', 'משוואות ד', 16),
  algebra('a5', 'משוואות ה', 17),
  algebra('a6', 'משוואות ו', 18),
  geometry('g1', 'טרפז – תכונות', 15),
  geometry('g1p', 'תרגול טרפזים', 16, 'practice'),
  geometry('g2', 'מעוין', 17),
  geometry('g3', 'דלתון', 19),
  node('u1', 'שיעור בלי תאריך', null, { parentTopic: 'geometry' }),
]

function renderViews(query = '', onClearSearch = vi.fn(), progress = {}) {
  render(
    <I18nProvider locale="he" messages={heMessages}>
      <CourseLessonViews
        lessons={LESSONS}
        progress={progress}
        courseSlug="grade-9"
        week={15}
        exam={null}
        query={query}
        onClearSearch={onClearSearch}
      />
    </I18nProvider>,
  )
  return onClearSearch
}

const rowTitles = () =>
  screen
    .queryAllByRole('link')
    .map((a) => a.querySelector('.class-row-title')?.firstChild?.textContent)

afterEach(cleanup)

describe('CourseLessonViews', () => {
  it("opens on the teacher's picks: four now, four more", () => {
    renderViews()
    expect(screen.getByRole('tab', { name: 'המלצות המורה' }).getAttribute('aria-selected')).toBe(
      'true',
    )
    expect(screen.getByText('מומלץ עכשיו')).toBeTruthy()
    expect(screen.getByText('אפשרויות נוספות')).toBeTruthy()
    expect(screen.getAllByRole('link')).toHaveLength(8)
    // One leading lesson in each parallel topic, this week's.
    expect(rowTitles().slice(0, 2)).toEqual(['משוואות ג', 'טרפז – תכונות'])
  })

  it('leaves the lesson the student is on to the main lesson card above', () => {
    renderViews('', vi.fn(), { a3: { percent: 40, lastOpenedAt: '2026-12-28T10:00:00.000Z' } })
    expect(rowTitles()[0]).toBe('משוואות ג')
    expect(document.querySelector('.class-row.current')).toBeNull()
  })

  it('numbers each lesson by its place in the full list', () => {
    renderViews()
    const first = screen.getAllByRole('link')[0]
    expect(first.querySelector('.class-row-seq')?.textContent).toBe('03')
  })

  it('shows eight more on "הצג שיעורים נוספים", until none are left', () => {
    renderViews()
    fireEvent.click(screen.getByRole('button', { name: 'הצג שיעורים נוספים' }))
    expect(screen.getAllByRole('link')).toHaveLength(LESSONS.length)
    expect(screen.queryByRole('button', { name: 'הצג שיעורים נוספים' })).toBeNull()
  })

  it('lists lessons by date with their plan slot, leaving out undated ones', () => {
    renderViews()
    fireEvent.click(screen.getByRole('tab', { name: 'לפי תאריך' }))
    expect(screen.getByText('השיעורים הקרובים למועד הנוכחי')).toBeTruthy()
    const first = screen.getAllByRole('link')[0]
    expect(first.querySelector('.class-row-date')?.textContent).toBe('דצמבר, שבוע 3')
    expect(rowTitles()).not.toContain('שיעור בלי תאריך')
  })

  it('lists one parent topic at a time', () => {
    renderViews()
    fireEvent.click(screen.getByRole('tab', { name: 'לפי נושא' }))
    const chips = within(screen.getByRole('group', { name: 'נושאים' })).getAllByRole('button')
    expect(chips.map((chip) => chip.textContent)).toEqual(['אלגברה', 'גיאומטריה'])
    expect(rowTitles()).toEqual([
      'משוואות א',
      'משוואות ב',
      'משוואות ג',
      'משוואות ד',
      'משוואות ה',
      'משוואות ו',
    ])
    fireEvent.click(screen.getByRole('button', { name: 'גיאומטריה' }))
    expect(rowTitles()).toEqual([
      'טרפז – תכונות',
      'תרגול טרפזים',
      'מעוין',
      'דלתון',
      'שיעור בלי תאריך',
    ])
  })

  it('shows the lessons asked for in the chat box, then date suggestions', () => {
    renderViews('אנחנו לומדים עכשיו טרפז')
    expect(screen.getByText('בהתאם לבקשה שלך')).toBeTruthy()
    expect(screen.getByText('עוד הצעות לפי התאריך')).toBeTruthy()
    expect(rowTitles().slice(0, 2)).toEqual(['טרפז – תכונות', 'תרגול טרפזים'])
    expect(screen.getAllByRole('link')).toHaveLength(8)
  })

  it('says so when nothing matches, and keeps the suggestions', () => {
    const onClear = renderViews('אסטרונומיה')
    expect(screen.getByText('לא נמצאו שיעורים בנושא המבוקש')).toBeTruthy()
    expect(screen.getAllByRole('link')).toHaveLength(8)
    fireEvent.click(screen.getByRole('button', { name: 'נקה חיפוש' }))
    expect(onClear).toHaveBeenCalled()
  })
})

describe('where the views live', () => {
  it('the solo course page shows them under the main lesson, or the whole course', () => {
    const onToggle = vi.fn()
    const nextUp = (fullCourse: boolean, views: React.ReactNode) => (
      <I18nProvider locale="he" messages={heMessages}>
        <CourseNextUp
          lead={<p>main lesson</p>}
          views={views}
          fullCourse={fullCourse}
          onToggleFullCourse={onToggle}
          fullCourseContent={<p>whole course</p>}
          learnedCount={2}
          learningTotal={9}
        />
      </I18nProvider>
    )
    const { rerender } = render(nextUp(false, <p>lesson views</p>))
    expect(screen.getByText('main lesson')).toBeTruthy()
    expect(screen.getByText('lesson views')).toBeTruthy()
    expect(screen.queryByText('whole course')).toBeNull()

    rerender(nextUp(false, null))
    expect(screen.getByText('אין כרגע שיעורים נוספים ברצף המומלץ.')).toBeTruthy()

    rerender(nextUp(true, <p>lesson views</p>))
    expect(screen.getByText('whole course')).toBeTruthy()
    expect(screen.queryByText('lesson views')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'חזרה לשיעורים הבאים' }))
    expect(onToggle).toHaveBeenCalled()
  })

  it("class mode keeps the class's whole list, scrolling, with no views", () => {
    render(
      <I18nProvider locale="he" messages={heMessages}>
        <CourseClassLessons
          lessons={LESSONS}
          current={LESSONS[2]}
          progress={{ a1: { percent: 100 }, a2: { percent: 100 }, a3: { percent: 40 } }}
          courseSlug="grade-9"
        />
      </I18nProvider>,
    )
    expect(screen.queryByRole('tablist')).toBeNull()
    expect(screen.getAllByRole('link')).toHaveLength(LESSONS.length)
    const list = screen.getByRole('list')
    expect(list.className).toContain('scroll')
    const current = list.querySelector<HTMLElement>('.class-row.current')
    if (!current) throw new Error('no current lesson row')
    expect(current.querySelector('.class-row-seq')?.textContent).toBe('03')
    expect(within(current).getByText('המשך למידה')).toBeTruthy()
  })
})
