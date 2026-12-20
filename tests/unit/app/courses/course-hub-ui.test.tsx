// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useDictation } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseComposer/useDictation'
import { CourseActionGrid } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/CourseActionGrid'
import { CourseExamRow } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/CourseExamRow'
import { CourseMainLesson } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/CourseMainLesson'
import { CourseModePanel } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/CourseModePanel'
import { CourseTeacherRow } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/CourseTeacherRow'
import { ExamPrepPlan } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/ExamPrepPlan'
import { HomeworkPicker } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/HomeworkPicker'
import { CourseTabs } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseTabs'
import { ChapterAccordion } from '@/app/(frontend)/courses/[courseSlug]/_components/LessonListTab/ChapterAccordion'
import type {
  ChapterRoadmapGroup,
  LessonSearchNode,
} from '@/app/(frontend)/courses/[courseSlug]/_components/LessonListTab/lessonRoadmapTypes'
import { setExamDates } from '@/client/state/localStorage/examDates'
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

const { push } = vi.hoisted(() => ({ push: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))

vi.mock('@/app/(frontend)/study-plan/_components/StudyPlanPanel', () => ({
  StudyPlanPanel: ({ stacked, course }: { stacked?: boolean; course?: { id: string } }) => (
    <div
      data-testid="study-plan"
      data-stacked={String(Boolean(stacked))}
      data-course={course?.id}
    />
  ),
}))

const he = (ui: React.ReactNode) =>
  render(
    <I18nProvider locale="he" messages={heMessages}>
      {ui}
    </I18nProvider>,
  )

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('CourseTeacherRow', () => {
  it('greets a returning student by name and offers the recommendations', () => {
    const onHome = vi.fn()
    he(
      <CourseTeacherRow
        persona="focused"
        teacherPending={false}
        studentName="נועם"
        returning
        atHome
        onHome={onHome}
      />,
    )
    expect(screen.getByRole('heading', { name: 'היי נועם, טוב שחזרת!' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'הכנתי לך כמה המלצות להיום' }))
    expect(onHome).toHaveBeenCalledTimes(1)
  })

  it('leads back home from both the photo and the line, away from home', () => {
    const onHome = vi.fn()
    he(
      <CourseTeacherRow
        persona="detailed"
        teacherPending={false}
        studentName={null}
        returning={false}
        atHome={false}
        onHome={onHome}
      />,
    )
    expect(screen.getByRole('heading', { name: 'היי, נעים להכיר!' })).toBeTruthy()
    const back = screen.getAllByRole('button', { name: 'בוא נחזור להמלצות שלי להיום' })
    expect(back).toHaveLength(2)
    back.forEach((button) => fireEvent.click(button))
    expect(onHome).toHaveBeenCalledTimes(2)
  })
})

describe('CourseActionGrid', () => {
  it('shows the four actions in the demo order, each in its activity color', () => {
    const onSelect = vi.fn()
    he(<CourseActionGrid active="exams" onSelect={onSelect} />)
    const buttons = screen.getAllByRole('button')
    expect(buttons.map((b) => b.textContent)).toEqual([
      'יש לי שיעורי בית',
      'יש לי בחינה',
      'ללמוד מאפס',
      'לתרגל נושא',
    ])
    expect(buttons.map((b) => b.getAttribute('aria-pressed'))).toEqual([
      'false',
      'true',
      'false',
      'false',
    ])
    expect(buttons.map((b) => b.className.match(/kind-\w+/)?.[0])).toEqual([
      'kind-homework',
      'kind-exam',
      'kind-learn',
      'kind-practice',
    ])
    fireEvent.click(buttons[3])
    expect(onSelect).toHaveBeenCalledWith('practice')
  })
})

const hubNode = (
  id: string,
  title: string,
  lessonType: LessonSearchNode['lessonType'] = 'learning',
): LessonSearchNode => ({
  lesson: { id, title, slug: id } as Lesson,
  chapterSlug: 'linear',
  chapterTitle: 'פונקציה קווית',
  displayIndex: 1,
  lessonType,
})

describe('CourseMainLesson', () => {
  const chapters = [
    { slug: 'algebra', title: 'אלגברה' },
    { slug: 'linear', title: 'פונקציה קווית' },
  ]

  it('continues the last lesson, with its kind and how much is done', () => {
    he(
      <CourseMainLesson
        main={{ state: 'continue', node: hubNode('line', 'משוואת ישר') }}
        progress={{ line: { completed: 3, total: 5, percent: 60 } }}
        courseSlug="c"
        chapters={chapters}
        onPickChapter={vi.fn()}
      />,
    )
    expect(screen.getByText('השיעור האחרון שלך')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'משוואת ישר - לימוד' })).toBeTruthy()
    expect(screen.getByText('60% הושלמו')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'המשך למידה' }).getAttribute('href')).toBe(
      '/courses/c/chapters/linear/lessons/line',
    )
    expect(screen.getByRole('button', { name: 'אנחנו בנושא אחר בכיתה' })).toBeTruthy()
  })

  it('asks what the class is on when there is nothing to go on', async () => {
    const onPickChapter = vi.fn()
    he(
      <CourseMainLesson
        main={{ state: 'unknown', node: null }}
        progress={{}}
        courseSlug="c"
        chapters={chapters}
        onPickChapter={onPickChapter}
      />,
    )
    expect(screen.getByRole('heading', { name: 'מה לומדים עכשיו בכיתה?' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'בחירת פרק' }))
    fireEvent.click(await screen.findByRole('button', { name: 'פונקציה קווית' }))
    expect(onPickChapter).toHaveBeenCalledWith('linear')
  })
})

describe('CourseExamRow', () => {
  it('names the exam day and how long is left, and opens the exam view', () => {
    const onOpen = vi.fn()
    he(
      <CourseExamRow
        exam={{ id: 'e1', date: '2026-12-13', label: 'משוואות ופונקציה קווית' }}
        daysUntil={7}
        onOpen={onOpen}
      />,
    )
    expect(screen.getByText('בחינה ב־13 בדצמבר')).toBeTruthy()
    expect(screen.getByText('משוואות ופונקציה קווית')).toBeTruthy()
    expect(screen.getByText('בעוד 7 ימים')).toBeTruthy()
    fireEvent.click(screen.getByRole('button'))
    expect(onOpen).toHaveBeenCalled()
  })
})

describe('CourseModePanel', () => {
  const nodes = [
    hubNode('ratio', 'יחס — מבוא'),
    hubNode('proportion', 'פרופורציה'),
    hubNode('ratio-drill', 'יחס', 'practice'),
  ]
  const renderPanel = (query: string) =>
    he(
      <CourseModePanel
        action="learn"
        nodes={nodes}
        progress={{}}
        anchor={null}
        courseSlug="c"
        query={query}
        browseContent={<div data-testid="browse" />}
      />,
    )

  it('recommends its kind of lessons before anything is typed', () => {
    renderPanel('')
    expect(screen.getByRole('heading', { name: 'מומלץ לך עכשיו' })).toBeTruthy()
    expect(screen.getByText('יחס — מבוא - לימוד')).toBeTruthy()
    expect(screen.getByText('פרופורציה - לימוד')).toBeTruthy()
    expect(screen.queryByText('יחס - תרגול')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'כל השיעורים' }))
    expect(screen.getByRole('heading', { name: 'כל שיעורי הלמידה' })).toBeTruthy()
    expect(screen.getByTestId('browse')).toBeTruthy()
  })

  it('narrows to the lessons matching what was typed', () => {
    renderPanel('פרופ')
    expect(screen.getByRole('heading', { name: 'תוצאות חיפוש' })).toBeTruthy()
    expect(screen.getByText('1 תוצאות')).toBeTruthy()
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(screen.queryByRole('button', { name: 'כל השיעורים' })).toBeNull()
  })
})

describe('ExamPrepPlan', () => {
  const renderPlan = (isSignedIn = true) =>
    he(
      <ExamPrepPlan
        course={{ id: 'course-1', slug: 'c', title: 'קורס', lessons: [] }}
        isSignedIn={isSignedIn}
        loginHref="/login?returnTo=%2Fcourses%2Fc"
      />,
    )

  it('opens the study plan inside "my prep plan"', () => {
    renderPlan()
    // The plan only loads once the row is opened.
    expect(screen.queryByTestId('study-plan')).toBeNull()
    const details = screen.getByText('תוכנית ההכנה שלי').closest('details')!
    details.open = true
    fireEvent(details, new Event('toggle'))
    expect(screen.getByTestId('study-plan').dataset.stacked).toBe('true')
    // With the course, so its topics match the course's lessons.
    expect(screen.getByTestId('study-plan').dataset.course).toBe('course-1')
  })

  it("shows the course's exam date on the plan row, as the demo does", () => {
    setExamDates('course-1', [{ id: 'e1', date: '2099-12-05' }])
    renderPlan()
    expect(screen.getByText('הבחינה ב־5.12')).toBeTruthy()
    window.localStorage.clear()
  })

  it('asks a signed-out student to log in before building a plan', () => {
    renderPlan(false)
    expect(
      screen.getByRole('link', { name: 'התחברו כדי לבנות תוכנית הכנה' }).getAttribute('href'),
    ).toBe('/login?returnTo=%2Fcourses%2Fc')
    expect(screen.queryByTestId('study-plan')).toBeNull()
  })
})

describe('HomeworkPicker', () => {
  const renderHomework = (isSignedIn = true) =>
    he(
      <HomeworkPicker
        courseId="course-1"
        isSignedIn={isSignedIn}
        loginHref="/login?returnTo=%2Fcourses%2Fc"
      />,
    )

  const chat = (n: number, messageCount = 2) => ({
    id: `chat-${n}`,
    contextKey: `ask:course-1:${n}`,
    title: n === 1 ? '' : `שאלה ${n}`,
    lastMessageAt: '2026-12-05T10:00:00.000Z',
    messageCount,
  })
  const stubChats = (conversations: Array<ReturnType<typeof chat>>) => {
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ conversations }) }))
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
  }

  beforeEach(() => push.mockClear())

  it('asks for a photo or file of the exercise, with no hint to type it', () => {
    stubChats([])
    renderHomework()
    expect(screen.getByRole('heading', { name: 'ניגשים לשיעורי הבית' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'צילום במצלמה' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'העלאת מסמך' })).toBeTruthy()
    expect(screen.queryByText(/להקליד/)).toBeNull()
  })

  it("lists the course's five latest Ask chats, then the rest on request", async () => {
    const fetchMock = stubChats([1, 2, 3, 4, 5, 6, 7].map((n) => chat(n, n === 3 ? 0 : 2)))
    renderHomework()
    // Open from the start, no click needed.
    const details = (await screen.findByText('השיחות הקודמות שלי')).closest('details')!
    expect(details.open).toBe(true)
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('contextKeyPrefix=ask%3Acourse-1')

    // The empty room (3) is skipped; an untitled one still gets a name.
    const links = () => screen.getAllByRole('link')
    expect(links().map((a) => a.textContent)).toEqual([
      'שיחה ללא כותרת5.12',
      'שאלה 25.12',
      'שאלה 45.12',
      'שאלה 55.12',
      'שאלה 65.12',
    ])
    expect(links()[1].getAttribute('href')).toBe('/ask?chat=chat-2&ctx=ask%3Acourse-1%3A2')

    fireEvent.click(screen.getByRole('button', { name: 'הצגת כל השיחות (6)' }))
    expect(links()).toHaveLength(6)
    expect(screen.queryByRole('button', { name: /הצגת כל השיחות/ })).toBeNull()
  })

  it('shows no chats row without any chats', async () => {
    const fetchMock = stubChats([chat(2, 0)])
    renderHomework()
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(screen.queryByText('השיחות הקודמות שלי')).toBeNull()
  })

  it('sends a signed-out student to log in, without looking up chats', () => {
    const fetchMock = stubChats([chat(2)])
    renderHomework(false)
    fireEvent.click(screen.getByRole('button', { name: 'צילום במצלמה' }))
    expect(push).toHaveBeenCalledWith('/login?returnTo=%2Fcourses%2Fc')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('CourseTabs', () => {
  it('offers learning, practice and exams only', () => {
    const onTabChange = vi.fn()
    he(<CourseTabs activeTab="practice" onTabChange={onTabChange} />)
    const tabs = screen.getAllByRole('button')
    expect(tabs.map((b) => b.textContent)).toEqual(['למידה', 'תרגול', 'בחינות'])
    expect(tabs[1].getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(tabs[2])
    expect(onTabChange).toHaveBeenCalledWith('exams')
  })
})

describe('ChapterAccordion', () => {
  it("shows the demo's chapter line and done count", () => {
    const group = {
      chapter: { id: 'c1', title: 'פונקציה קווית', slug: 'c1' },
      chapterIndex: 0,
      completedCount: 1,
      totalCount: 2,
      hasFeatured: false,
      lessons: [],
    } as unknown as ChapterRoadmapGroup
    he(
      <AccordionPrimitive.Root type="multiple">
        <ChapterAccordion group={group} visibleLessons={[]} courseSlug="c" />
      </AccordionPrimitive.Root>,
    )
    expect(screen.getByText('פרק 1 · 2 שיעורים')).toBeTruthy()
    expect(screen.getByText('1/2 הושלמו')).toBeTruthy()
  })
})

describe('useDictation', () => {
  const instances: Array<Record<string, unknown>> = []
  class FakeRecognition {
    lang = ''
    interimResults = true
    onresult: ((e: unknown) => void) | null = null
    onend: (() => void) | null = null
    onerror: ((e: { error: string }) => void) | null = null
    start = vi.fn()
    stop = vi.fn()
    constructor() {
      instances.push(this as unknown as Record<string, unknown>)
    }
  }

  it('falls back to the unavailable message without speech recognition', () => {
    vi.stubGlobal('SpeechRecognition', undefined)
    vi.stubGlobal('webkitSpeechRecognition', undefined)
    const onUnavailable = vi.fn()
    const { result } = renderHook(() =>
      useDictation({
        locale: 'he',
        onText: vi.fn(),
        onUnavailable,
        onBlocked: vi.fn(),
        onFailed: vi.fn(),
      }),
    )
    act(() => result.current.toggle())
    expect(onUnavailable).toHaveBeenCalled()
  })

  it('tells a refused mic apart from a recording that went wrong', () => {
    vi.stubGlobal('webkitSpeechRecognition', FakeRecognition)
    const onBlocked = vi.fn()
    const onFailed = vi.fn()
    const { result } = renderHook(() =>
      useDictation({ locale: 'he', onText: vi.fn(), onUnavailable: vi.fn(), onBlocked, onFailed }),
    )
    const rec = instances.at(-1) as unknown as FakeRecognition
    act(() => result.current.toggle())
    act(() => rec.onerror?.({ error: 'not-allowed' }))
    expect(onBlocked).toHaveBeenCalledTimes(1)
    expect(onFailed).not.toHaveBeenCalled()
    expect(result.current.listening).toBe(false)
    act(() => rec.onerror?.({ error: 'no-speech' }))
    expect(onFailed).toHaveBeenCalledTimes(1)
  })

  it('puts what was said into the composer, in Hebrew', () => {
    vi.stubGlobal('webkitSpeechRecognition', FakeRecognition)
    const onText = vi.fn()
    const { result } = renderHook(() =>
      useDictation({
        locale: 'he',
        onText,
        onUnavailable: vi.fn(),
        onBlocked: vi.fn(),
        onFailed: vi.fn(),
      }),
    )
    act(() => result.current.toggle())
    expect(result.current.listening).toBe(true)
    const rec = instances.at(-1) as unknown as FakeRecognition
    expect(rec.lang).toBe('he-IL')
    act(() => rec.onresult?.({ results: [[{ transcript: 'אסימפטוטות' }]] }))
    expect(onText).toHaveBeenCalledWith('אסימפטוטות')
    act(() => rec.onend?.())
    expect(result.current.listening).toBe(false)
  })
})
