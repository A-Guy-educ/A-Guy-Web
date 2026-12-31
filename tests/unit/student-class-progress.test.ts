/**
 * "הכיתה החדשה" on /stats: a school student's class lessons with how much of
 * each they did, their independence and their score — the same numbers the
 * teacher dashboard shows for them.
 */
import { describe, expect, it } from 'vitest'

import { toStudentClassLessons } from '@/server/services/classroom/student-class-progress-shape'
import type {
  ClassProgressResponse,
  QuestionProgress,
  StudentLessonProgress,
} from '@/server/services/teacher-dashboard/class-progress-shape'
import { lessonIndependence, lessonScore } from '@/server/services/teacher-dashboard/lesson-stat'
import type { SectionOutcome } from '@/lib/exercises/sectionOutcome'

const question = (patch: Partial<QuestionProgress> = {}): QuestionProgress => ({
  id: 'e:b',
  status: 'solved',
  mistakes: 0,
  hints: 0,
  explanations: 0,
  ...patch,
})

const lessonProgress = (
  patch: Partial<StudentLessonProgress> = {},
  outcomes: SectionOutcome[] = [],
): StudentLessonProgress => ({
  status: 'in_progress',
  minutes: 0,
  exercisesDone: 0,
  questions: [],
  sections: outcomes.map((outcome, i) => ({ id: `s${i}`, outcome })),
  ...patch,
})

describe('lessonScore', () => {
  it('gives a question solved alone 100', () => {
    expect(lessonScore(lessonProgress({ questions: [question()] }))).toBe(100)
  })

  it('takes points off for mistakes, hints and explanations', () => {
    expect(lessonScore(lessonProgress({ questions: [question({ mistakes: 1 })] }))).toBe(85)
    expect(lessonScore(lessonProgress({ questions: [question({ hints: 1 })] }))).toBe(75)
    expect(
      lessonScore(lessonProgress({ questions: [question({ explanations: 1, mistakes: 6 })] })),
    ).toBe(0)
  })

  it('averages over every question, the unanswered ones scoring 0', () => {
    const questions = [question(), question({ status: 'unseen' }), question({ status: 'unsolved' })]
    expect(lessonScore(lessonProgress({ questions }))).toBe(33)
  })

  it('has no score before any question is answered', () => {
    expect(lessonScore(lessonProgress({ questions: [question({ status: 'unseen' })] }))).toBeNull()
    expect(lessonScore(lessonProgress())).toBeNull()
  })
})

describe('lessonIndependence', () => {
  it('counts sections solved alone out of all of them, skipped ones included', () => {
    expect(lessonIndependence(lessonProgress({}, ['alone', 'with-help', 'skipped', 'alone']))).toBe(
      50,
    )
  })

  it('has no independence for a lesson without questions', () => {
    expect(lessonIndependence(lessonProgress())).toBeNull()
  })
})

type CourseLesson = ClassProgressResponse['lessons'][number]

const courseLesson = (id: string, patch: Partial<CourseLesson> = {}): CourseLesson => ({
  id,
  title: `Lesson ${id}`,
  questionCount: 0,
  exerciseCount: 0,
  chapterId: 'c1',
  type: 'learning',
  ...patch,
})

const baseInput = {
  hiddenLessonIds: [] as string[],
  hrefs: new Map<string, string>(),
  chatPercents: {} as Record<string, number>,
  lastOpenedAt: new Map<string, string>(),
}

describe('toStudentClassLessons', () => {
  it('lists only the lessons the student started, leaving out hidden ones', () => {
    const rows = toStudentClassLessons({
      ...baseInput,
      lessons: [courseLesson('a'), courseLesson('b'), courseLesson('c')],
      progress: { a: lessonProgress(), c: lessonProgress() },
      hiddenLessonIds: ['c'],
    })
    expect(rows.map((r) => r.id)).toEqual(['a'])
  })

  it('shows the last opened lesson first, then the course order', () => {
    const rows = toStudentClassLessons({
      ...baseInput,
      lessons: [courseLesson('a'), courseLesson('b'), courseLesson('c'), courseLesson('d')],
      progress: {
        a: lessonProgress(),
        b: lessonProgress(),
        c: lessonProgress(),
        d: lessonProgress(),
      },
      lastOpenedAt: new Map([
        ['b', '2026-12-01T10:00:00.000Z'],
        ['c', '2026-12-20T10:00:00.000Z'],
      ]),
    })
    expect(rows.map((r) => r.id)).toEqual(['c', 'b', 'a', 'd'])
  })

  it('takes the further of exercises done and the chat view percent, and 100 once completed', () => {
    const rows = toStudentClassLessons({
      ...baseInput,
      lessons: [
        courseLesson('a', { exerciseCount: 4 }),
        courseLesson('b', { exerciseCount: 4 }),
        courseLesson('c', { exerciseCount: 4 }),
      ],
      progress: {
        a: lessonProgress({ exercisesDone: 1 }),
        b: lessonProgress({ exercisesDone: 1 }),
        c: lessonProgress({ exercisesDone: 1, status: 'completed' }),
      },
      chatPercents: { b: 60 },
    })
    expect(rows.map((r) => r.completion)).toEqual([25, 60, 100])
  })

  it('carries the type, link, score and independence of each lesson', () => {
    const [row] = toStudentClassLessons({
      ...baseInput,
      lessons: [courseLesson('a', { type: 'practice', title: 'מקביליות' })],
      progress: {
        a: lessonProgress({ questions: [question({ mistakes: 1 })] }, ['with-help', 'alone']),
      },
      hrefs: new Map([['a', '/courses/k/chapters/ch/lessons/a']]),
    })
    expect(row).toEqual({
      id: 'a',
      title: 'מקביליות',
      type: 'practice',
      href: '/courses/k/chapters/ch/lessons/a',
      completion: 0,
      independence: 50,
      score: 85,
    })
  })

  it('leaves a lesson with no page unlinked', () => {
    const [row] = toStudentClassLessons({
      ...baseInput,
      lessons: [courseLesson('a')],
      progress: { a: lessonProgress() },
    })
    expect(row.href).toBeNull()
  })
})
