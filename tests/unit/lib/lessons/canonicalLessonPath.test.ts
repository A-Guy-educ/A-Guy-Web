import { describe, expect, it } from 'vitest'

import type { Lesson } from '@/infra/types/content'
import { canonicalLessonPath, movedLessonRedirectPath } from '@/lib/lessons/canonicalLessonPath'

const lessonIn = (courseSlug: string, chapterSlug: string, lessonSlug: string) =>
  ({
    id: `lesson-${lessonSlug}`,
    title: lessonSlug,
    slug: lessonSlug,
    chapter: {
      id: `chapter-${chapterSlug}`,
      title: chapterSlug,
      slug: chapterSlug,
      course: { id: `course-${courseSlug}`, title: courseSlug, slug: courseSlug },
    },
  }) as Lesson

describe('canonicalLessonPath', () => {
  it("builds the URL from the lesson's own chapter and course", () => {
    expect(canonicalLessonPath(lessonIn('parbula', '9th_grade-alg-Copy', 'algbra31'))).toBe(
      '/courses/parbula/chapters/9th_grade-alg-Copy/lessons/algbra31',
    )
  })

  it('encodes slugs that are not URL-safe', () => {
    expect(canonicalLessonPath(lessonIn('math', 'ch 1', 'item-059190 - Copy'))).toBe(
      '/courses/math/chapters/ch%201/lessons/item-059190%20-%20Copy',
    )
  })

  it('is null when the chapter or course is not populated', () => {
    const lesson = lessonIn('math', 'ch-1', 'lesson-1')
    expect(canonicalLessonPath({ ...lesson, chapter: 'chapter-id' })).toBeNull()
    expect(
      canonicalLessonPath({
        ...lesson,
        chapter: { id: 'c', title: 'c', slug: 'ch-1', course: 'x' },
      }),
    ).toBeNull()
  })
})

describe('movedLessonRedirectPath', () => {
  it('redirects when the lesson moved to another chapter', () => {
    expect(
      movedLessonRedirectPath({
        lesson: lessonIn('parbula', '9th_grade-alg-Copy', 'algbra31'),
        courseSlug: 'parbula',
        chapterSlug: '9th_grade-alg',
      }),
    ).toBe('/courses/parbula/chapters/9th_grade-alg-Copy/lessons/algbra31')
  })

  it('redirects when the lesson moved to another course', () => {
    expect(
      movedLessonRedirectPath({
        lesson: lessonIn('----', 'chapter_2-copy-a4c76f', '------308067'),
        courseSlug: 'parbula',
        chapterSlug: 'course-9',
      }),
    ).toBe('/courses/----/chapters/chapter_2-copy-a4c76f/lessons/------308067')
  })

  it('redirects when only the course differs', () => {
    expect(
      movedLessonRedirectPath({
        lesson: lessonIn('new-course', 'shared-chapter', 'lesson-1'),
        courseSlug: 'old-course',
        chapterSlug: 'shared-chapter',
      }),
    ).toBe('/courses/new-course/chapters/shared-chapter/lessons/lesson-1')
  })

  it("redirects from an archived old course, using only the lesson's own course", () => {
    // `7` (ח' בסיס) no longer resolves; the decision never looks it up.
    expect(
      movedLessonRedirectPath({
        lesson: lessonIn('course-8', 'course-8', 'coordinate-points-1-copy-b4c148'),
        courseSlug: '7',
        chapterSlug: 'course-8-copy-b4c148',
      }),
    ).toBe('/courses/course-8/chapters/course-8/lessons/coordinate-points-1-copy-b4c148')
  })

  it('keeps the query string and the sub-route tail', () => {
    expect(
      movedLessonRedirectPath({
        lesson: lessonIn('math', 'new-chapter', 'lesson-1'),
        courseSlug: 'math',
        chapterSlug: 'old-chapter',
        tail: '/exercises/ex-2',
        searchParams: { block: '3', tag: ['a', 'b'], empty: undefined },
      }),
    ).toBe('/courses/math/chapters/new-chapter/lessons/lesson-1/exercises/ex-2?block=3&tag=a&tag=b')
  })

  it('does not redirect when the URL already matches', () => {
    expect(
      movedLessonRedirectPath({
        lesson: lessonIn('math', 'ch-1', 'lesson-1'),
        courseSlug: 'math',
        chapterSlug: 'ch-1',
        searchParams: { block: '1' },
      }),
    ).toBeNull()
  })

  it('does not redirect a percent-encoded URL that already matches (no redirect loop)', () => {
    expect(
      movedLessonRedirectPath({
        lesson: lessonIn('math', 'ch 1', 'lesson-1'),
        courseSlug: 'math',
        chapterSlug: 'ch%201',
      }),
    ).toBeNull()
  })

  it('does not redirect when the lesson is missing, so the route 404s', () => {
    expect(
      movedLessonRedirectPath({ lesson: null, courseSlug: 'math', chapterSlug: 'ch-1' }),
    ).toBeNull()
  })

  it("does not redirect when the lesson's chapter or course is not populated", () => {
    expect(
      movedLessonRedirectPath({
        lesson: { ...lessonIn('math', 'ch-1', 'lesson-1'), chapter: 'chapter-id' },
        courseSlug: 'old',
        chapterSlug: 'old',
      }),
    ).toBeNull()
  })
})
