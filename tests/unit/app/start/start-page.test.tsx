// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { groupCourses } from '@/app/(frontend)/start/groupCourses'
import { getExamDates } from '@/client/state/localStorage/examDates'
import { StartPageClient } from '@/app/(frontend)/start/StartPageClient'
import type { Course } from '@/infra/types/content'
import { I18nProvider } from '@/ui/web/providers/I18n'
import { personaForSlug } from '@/ui/web/privateLesson/teacherPersonas'
import { TutorPortrait } from '@/ui/web/privateLesson/TutorPortrait'

import heMessages from '../../../../src/i18n/he.json'

const auth = vi.hoisted(() => ({ user: { id: 'u1' } as { id: string } | null }))

vi.mock('@/client/hooks/useCurrentUser', () => ({
  useCurrentUser: () => ({ user: auth.user, isLoading: false }),
}))
vi.mock('@/client/utils/guest-session-beacon', () => ({ trackOnboardingStep: vi.fn() }))
vi.mock('@/ui/web/auth/OnboardingCompleteLoginModal', () => ({
  OnboardingCompleteLoginModal: () => null,
}))

const course = (id: string, title: string): Course =>
  ({ id, title, slug: id, courseLabel: 'חטיבה' }) as unknown as Course

const COURSES = [
  course('physics', 'פיזיקה'),
  course('g7', 'כיתה ז׳'),
  course('g8-adv', "כיתה ח' - מתקדם "),
  course('g8-basic', "כיתה ח' - בסיס"),
  course('g12-372', 'כיתה יב  - שאלון 372'),
]

const PROFILES = [
  { slug: 'teacher_focused', label: 'מורה ממוקד', description: 'ממוקד' },
  { slug: 'teacher_patient', label: 'מורה סבלני', description: 'סבלני' },
  { slug: 'teacher_challenging', label: 'מורה מאתגר', description: 'מאתגר' },
]

describe('groupCourses', () => {
  it('splits "grade - level" titles into one group per grade, keeping order', () => {
    const groups = groupCourses(COURSES)
    expect(groups.map((g) => [g.label, g.tracks.map((t) => t.title)])).toEqual([
      ['פיזיקה', ['פיזיקה']],
      ['כיתה ז׳', ['כיתה ז׳']],
      ["כיתה ח'", ['מתקדם', 'בסיס']],
      ['כיתה יב', ['שאלון 372']],
    ])
  })
})

describe('personaForSlug', () => {
  it('maps the Admin profiles to the demo teachers and gives unknown ones a face', () => {
    expect(personaForSlug('teacher_patient')).toBe('detailed')
    expect(personaForSlug('teacher_focused')).toBe('focused')
    expect(personaForSlug('teacher_challenging')).toBe('attentive')
    expect(personaForSlug('teacher_new', 4)).toBe('focused')
    expect(personaForSlug(null)).toBe('detailed')
  })
})

describe('StartPageClient', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    fetchMock.mockReset()
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve(
        new Response(
          JSON.stringify(url === '/api/teacher-profiles' ? { profiles: PROFILES } : {}),
          { status: 200 },
        ),
      ),
    )
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    window.localStorage.clear()
  })

  const renderStart = (initialTeacherSlug?: string, returnTo?: string, presetCourse?: Course) =>
    render(
      <I18nProvider locale="he" messages={heMessages}>
        <StartPageClient
          courses={COURSES}
          direction="rtl"
          isNewUser
          initialTeacherSlug={initialTeacherSlug}
          returnTo={returnTo}
          presetCourse={presetCourse}
        />
      </I18nProvider>,
    )

  it('asks for a teacher with the demo names, in the demo order', async () => {
    renderStart()
    expect(screen.getByRole('heading', { name: 'איזה מורה תרצו?' })).toBeTruthy()
    await screen.findByText('החופר')
    const names = screen
      .getAllByRole('button')
      .map((b) => b.querySelector('strong')?.textContent)
      .filter(Boolean)
    expect(names).toEqual(['החופר', 'הממוקדת', 'הקשוב'])
  })

  it('saves the picked teacher and moves to the class step', async () => {
    renderStart()
    fireEvent.click(await screen.findByRole('button', { name: /הקשוב/ }))

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/user-settings',
      expect.objectContaining({
        body: JSON.stringify({ teacherProfileSlug: 'teacher_challenging' }),
      }),
    )
    expect(screen.getByRole('heading', { name: 'באיזו כיתה וברמה לומדים?' })).toBeTruthy()
    const proceed = screen.getByRole('button', { name: 'ממשיכים' })
    expect(proceed).toHaveProperty('disabled', true)

    fireEvent.click(screen.getByRole('button', { name: "כיתה ח' · בסיס" }))
    expect(proceed).toHaveProperty('disabled', false)

    fireEvent.click(screen.getByRole('button', { name: 'חזרה' }))
    expect(screen.getByRole('heading', { name: 'איזה מורה תרצו?' })).toBeTruthy()
  })

  describe('the class step on a screen too short for every track', () => {
    const scrollBy = vi.fn()

    // jsdom has no layout: give the course list a 900px body in a 400px window.
    beforeEach(() => {
      scrollBy.mockReset()
      for (const [prop, px] of [
        ['scrollHeight', 900],
        ['clientHeight', 400],
      ] as const) {
        Object.defineProperty(HTMLElement.prototype, prop, {
          configurable: true,
          get(this: HTMLElement) {
            return this.classList.contains('course-picker-body') ? px : 0
          },
        })
      }
      HTMLElement.prototype.scrollBy = scrollBy
    })
    afterEach(() => {
      const proto = HTMLElement.prototype as unknown as Record<string, unknown>
      delete proto.scrollHeight
      delete proto.clientHeight
      delete proto.scrollBy
    })

    it('says there is more below, scrolls on tap, and goes away at the end', async () => {
      renderStart('teacher_focused')
      const cue = await screen.findByRole('button', { name: 'יש עוד למטה' })

      fireEvent.click(cue)
      expect(scrollBy).toHaveBeenCalledWith({ top: 280, behavior: 'smooth' })

      const body = document.querySelector('.course-picker-body') as HTMLElement
      Object.defineProperty(body, 'scrollTop', { configurable: true, value: 500 })
      fireEvent.scroll(body)
      expect(screen.queryByRole('button', { name: 'יש עוד למטה' })).toBeNull()
    })
  })

  it('shows no "more below" cue when every track fits', async () => {
    renderStart('teacher_focused')
    await screen.findByRole('button', { name: "כיתה ח' · בסיס" })
    expect(screen.queryByRole('button', { name: 'יש עוד למטה' })).toBeNull()
  })

  describe('the exam step', () => {
    const assign = vi.fn()
    const originalLocation = window.location

    beforeEach(() => {
      assign.mockReset()
      Object.defineProperty(window, 'location', {
        configurable: true,
        value: { ...originalLocation, assign },
      })
    })
    afterEach(() => {
      Object.defineProperty(window, 'location', { configurable: true, value: originalLocation })
      document.cookie = 'start_wizard_completed=; path=/; max-age=0'
      auth.user = { id: 'u1' }
    })

    const reachExamStep = async () => {
      renderStart('teacher_focused')
      fireEvent.click(await screen.findByRole('button', { name: "כיתה ח' · בסיס" }))
      fireEvent.click(screen.getByRole('button', { name: 'ממשיכים' }))
    }

    it('asks for the next exam after the class, as step 3 of 3', async () => {
      await reachExamStep()
      expect(screen.getByRole('heading', { name: 'מתי הבחינה הקרובה?' })).toBeTruthy()
      expect(screen.getByText('נעים להכיר · 3 מתוך 3')).toBeTruthy()
      fireEvent.click(screen.getByRole('button', { name: 'חזרה' }))
      expect(screen.getByRole('heading', { name: 'באיזו כיתה וברמה לומדים?' })).toBeTruthy()
    })

    it("saves the date as the course's exam and opens the course", async () => {
      await reachExamStep()
      fireEvent.change(screen.getByLabelText('תאריך הבחינה'), { target: { value: '2099-06-01' } })
      fireEvent.click(screen.getByRole('button', { name: 'מתחילים' }))
      expect(getExamDates('g8-basic').map((e) => e.date)).toEqual(['2099-06-01'])
      expect(assign).toHaveBeenCalledWith('/courses/g8-basic')
    })

    it('goes on without a date', async () => {
      await reachExamStep()
      fireEvent.click(screen.getByRole('button', { name: 'עדיין אין תאריך' }))
      expect(getExamDates('g8-basic')).toEqual([])
      expect(assign).toHaveBeenCalledWith('/courses/g8-basic')
    })

    it('leaves no "wizard done" mark for a signed-in student: the next sign-up still onboards', async () => {
      await reachExamStep()
      fireEvent.click(screen.getByRole('button', { name: 'עדיין אין תאריך' }))
      expect(document.cookie).not.toContain('start_wizard_completed')
    })

    it('marks the wizard done for a guest, for the sign-up that follows', async () => {
      auth.user = null
      await reachExamStep()
      fireEvent.click(screen.getByRole('button', { name: 'עדיין אין תאריך' }))
      expect(document.cookie).toContain('start_wizard_completed=1')
      expect(assign).not.toHaveBeenCalled()
    })

    it('as sign-up onboarding, saves everything and returns where the student was going', async () => {
      const lesson = '/courses/g8-basic/chapters/ch/lessons/l?start=1'
      renderStart('teacher_focused', lesson)
      fireEvent.click(await screen.findByRole('button', { name: "כיתה ח' · בסיס" }))
      fireEvent.click(screen.getByRole('button', { name: 'ממשיכים' }))
      fireEvent.change(screen.getByLabelText('תאריך הבחינה'), { target: { value: '2099-06-01' } })
      fireEvent.click(screen.getByRole('button', { name: 'מתחילים' }))

      expect(getExamDates('g8-basic').map((e) => e.date)).toEqual(['2099-06-01'])
      expect(assign).toHaveBeenCalledWith(lesson)
    })

    it('with the course already decided (class join): teacher, then exam date, 2 steps', async () => {
      // A class course that isn't in the picker's list.
      const classCourse = course('class-7', 'כיתה ז׳ — בית ספר הדר')
      renderStart(undefined, '/courses/class-7', classCourse)
      expect(screen.getByText('נעים להכיר · 1 מתוך 2')).toBeTruthy()

      fireEvent.click(await screen.findByRole('button', { name: /הקשוב/ }))
      expect(screen.queryByRole('heading', { name: 'באיזו כיתה וברמה לומדים?' })).toBeNull()
      expect(screen.getByRole('heading', { name: 'מתי הבחינה הקרובה?' })).toBeTruthy()
      expect(screen.getByText('נעים להכיר · 2 מתוך 2')).toBeTruthy()

      // Back goes to the teacher, not to a class question.
      fireEvent.click(screen.getByRole('button', { name: 'חזרה' }))
      expect(screen.getByRole('heading', { name: 'איזה מורה תרצו?' })).toBeTruthy()
      fireEvent.click(screen.getByRole('button', { name: /הקשוב/ }))

      fireEvent.change(screen.getByLabelText('תאריך הבחינה'), { target: { value: '2099-06-01' } })
      fireEvent.click(screen.getByRole('button', { name: 'מתחילים' }))
      expect(getExamDates('class-7').map((e) => e.date)).toEqual(['2099-06-01'])
      expect(assign).toHaveBeenCalledWith('/courses/class-7')
    })
  })

  it('opens on the class step when the landing page already picked a teacher', async () => {
    renderStart('teacher_focused')
    expect(await screen.findByRole('heading', { name: 'באיזו כיתה וברמה לומדים?' })).toBeTruthy()
  })

  it('still asks for a teacher when the landing slug is unknown', async () => {
    renderStart('nobody')
    await screen.findByText('החופר')
    expect(screen.getByRole('heading', { name: 'איזה מורה תרצו?' })).toBeTruthy()
  })
})

describe('TutorPortrait', () => {
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('says hello every 11 seconds and winks on click (החופר only)', () => {
    vi.useFakeTimers()
    render(
      <TutorPortrait persona="detailed" label="המורה שבחרתם — החופר" winkTitle="לחצו לקריצה" />,
    )
    const portrait = screen.getByRole('button', { name: 'המורה שבחרתם — החופר' })
    expect(portrait.className).not.toContain('quiet-hello')

    act(() => {
      vi.advanceTimersByTime(11000)
    })
    expect(portrait.className).toContain('quiet-hello')

    fireEvent.animationEnd(portrait)
    fireEvent.click(portrait)
    expect(portrait.className).toContain('wink-hello')
  })

  it('is a still image for the other teachers', () => {
    render(
      <TutorPortrait persona="focused" label="המורה שבחרתם — הממוקדת" winkTitle="לחצו לקריצה" />,
    )
    expect(screen.getByRole('img', { name: 'המורה שבחרתם — הממוקדת' })).toBeTruthy()
  })
})
