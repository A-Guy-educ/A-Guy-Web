import { describe, expect, it } from 'vitest'

import type { Course, Lesson } from '@/infra/types/content'
import { chapterLessonLinks } from '@/lib/lessons/chapterLessonLinks'

const course: Course = { id: 'c1', title: 'Math', accessType: 'mandatory' }
const NONE: ReadonlySet<string> = new Set()

const lesson = (n: number, overrides: Partial<Lesson> = {}): Lesson => ({
  id: `l${n}`,
  title: `Lesson ${n} `,
  slug: `lesson-${n}`,
  chapter: { id: 'ch1', title: 'Chapter' },
  ...overrides,
})

const linksFrom = (courseLessons: Lesson[], current: Lesson, hidden = NONE) =>
  chapterLessonLinks({
    courseLessons,
    current,
    course,
    chapterPath: '/courses/math/chapters/ch1',
    hiddenLessonIds: hidden,
  })
const ids = (links: Array<{ id: string }>) => links.map((link) => link.id)

describe('chapterLessonLinks', () => {
  it('links the other lessons of the chapter, in chapter order', () => {
    const lessons = [1, 2, 3].map((n) => lesson(n))
    const other = lesson(9, { chapter: { id: 'ch2', title: 'Other' } })
    expect(linksFrom([...lessons, other], lessons[1])).toEqual([
      { id: 'l1', title: 'Lesson 1', href: '/courses/math/chapters/ch1/lessons/lesson-1' },
      { id: 'l3', title: 'Lesson 3', href: '/courses/math/chapters/ch1/lessons/lesson-3' },
    ])
  })

  it('links every lesson of a long chapter from the same number of pages', () => {
    const lessons = Array.from({ length: 20 }, (_, i) => lesson(i))
    const inbound = lessons.flatMap((current) => ids(linksFrom(lessons, current)))
    const counts = lessons.map(({ id }) => inbound.filter((linked) => linked === id).length)
    expect(new Set(counts)).toEqual(new Set([8]))
  })

  it('leaves out lessons a guest cannot open and lessons the teacher hid', () => {
    const current = lesson(1)
    const lessons = [
      current,
      lesson(2, { accessType: 'paid' }),
      lesson(3, { contentStatus: 'soon' }),
      lesson(4, { slug: null }),
      lesson(5),
      lesson(6),
    ]
    expect(ids(linksFrom(lessons, current, new Set(['l5'])))).toEqual(['l6'])
  })

  it('encodes slugs that are not URL-safe', () => {
    const current = lesson(1)
    const [link] = linksFrom([current, lesson(2, { slug: 'item 2 - Copy' })], current)
    expect(link.href).toBe('/courses/math/chapters/ch1/lessons/item%202%20-%20Copy')
  })
})
