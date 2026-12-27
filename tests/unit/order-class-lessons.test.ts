import { describe, expect, it } from 'vitest'

import {
  orderClassLessons,
  pickClassLesson,
} from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/orderClassLessons'
import { buildLessonSearchNodes } from '@/app/(frontend)/courses/[courseSlug]/_components/LessonListTab/buildLessonSearchNodes'
import type { Chapter, Lesson } from '@/infra/types/content'

const chapter = (id: string, order: number) =>
  ({ id, slug: id, title: `Chapter ${id}`, order }) as unknown as Chapter
const lesson = (id: string, chapterId: string, type: string, order: number, extra = {}) =>
  ({ id, slug: id, title: id, chapter: chapterId, type, order, ...extra }) as unknown as Lesson
const ids = (nodes: Array<{ lesson: { id: string } }>) => nodes.map((n) => n.lesson.id)

describe('orderClassLessons', () => {
  const chapters = [chapter('b', 2), chapter('a', 1), chapter('empty', 3)]

  it('lists chapters in course order, learning before practice within each', () => {
    const nodes = buildLessonSearchNodes({
      chapters,
      lessons: [
        lesson('b-practice', 'b', 'practice', 1),
        lesson('b-learn', 'b', 'learning', 1),
        lesson('a-learn-2', 'a', 'learning', 2),
        lesson('a-learn-1', 'a', 'learning', 1),
      ],
    })

    expect(ids(orderClassLessons(chapters, nodes))).toEqual([
      'a-learn-1',
      'a-learn-2',
      'b-learn',
      'b-practice',
    ])
  })

  it('leaves out lessons still coming soon', () => {
    const nodes = buildLessonSearchNodes({
      chapters,
      lessons: [
        lesson('open', 'a', 'learning', 1),
        lesson('soon', 'a', 'learning', 2, { contentStatus: 'soon' }),
      ],
    })

    expect(ids(orderClassLessons(chapters, nodes))).toEqual(['open'])
  })
})

describe('pickClassLesson', () => {
  const chapters = [chapter('a', 1)]
  const lessons = orderClassLessons(
    chapters,
    buildLessonSearchNodes({
      chapters,
      lessons: [
        lesson('one', 'a', 'learning', 1),
        lesson('two', 'a', 'learning', 2),
        lesson('quiz', 'a', 'exam', 1),
      ],
    }),
  )
  const progress = (percents: Record<string, number>, openedAt: Record<string, string> = {}) =>
    Object.fromEntries(
      Object.entries(percents).map(([id, percent]) => [
        id,
        { completed: 0, total: 0, percent, lastOpenedAt: openedAt[id] },
      ]),
    )

  it('starts a new student on the first lesson', () => {
    expect(pickClassLesson(lessons, {})?.lesson.id).toBe('one')
  })

  it('keeps the lesson the student last opened and has not finished', () => {
    const map = progress({ one: 100, quiz: 30 }, { quiz: '2026-12-20T10:00:00Z' })
    expect(pickClassLesson(lessons, map)?.lesson.id).toBe('quiz')
  })

  it('moves on past finished lessons', () => {
    expect(pickClassLesson(lessons, progress({ one: 100 }))?.lesson.id).toBe('two')
  })

  it('has none once every lesson is done', () => {
    expect(pickClassLesson(lessons, progress({ one: 100, two: 100, quiz: 100 }))).toBeNull()
  })
})
