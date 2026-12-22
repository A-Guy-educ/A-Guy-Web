import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { Course, Lesson } from '@/infra/types/content'

const queryLessonBySlugMock = vi.fn()
const queryCourseMock = vi.fn()

vi.mock('@/server/repos/queries/lessons', () => ({
  queryLessonBySlug: (args: unknown) => queryLessonBySlugMock(args),
}))
vi.mock('@/server/repos/queries/courses', () => ({
  queryCourseBySlugWithFallback: (args: unknown) => queryCourseMock(args),
}))

const { lessonSlugFallback } = await import('@/server/services/lesson-slug-fallback')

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

const liveCourse = (slug: string) => ({ course: { id: slug, title: slug, slug } as Course })
const noCourse = { course: null, isLocaleFallback: false }

describe('lessonSlugFallback', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    queryLessonBySlugMock.mockResolvedValue(null)
    queryCourseMock.mockResolvedValue(noCourse)
  })

  it('permanently redirects a mapped old slug to its replacement, keeping the query string', async () => {
    queryLessonBySlugMock.mockResolvedValue(
      lessonIn('parbula', 'geometry', 'trapezoid-definition-properties'),
    )

    await expect(
      lessonSlugFallback({
        courseSlug: 'parbula',
        lessonSlug: 'trapezoid-1',
        searchParams: { from: 'teacher' },
      }),
    ).resolves.toEqual({
      path: '/courses/parbula/chapters/geometry/lessons/trapezoid-definition-properties?from=teacher',
      permanent: true,
    })
    expect(queryLessonBySlugMock).toHaveBeenCalledWith({ slug: 'trapezoid-definition-properties' })
    expect(queryCourseMock).not.toHaveBeenCalled()
  })

  it('uses where the replacement lives, not the course in the URL', async () => {
    queryLessonBySlugMock.mockResolvedValue(
      lessonIn('----', 'chapter_2-copy-a4c76f', '------308067'),
    )

    await expect(
      lessonSlugFallback({ courseSlug: 'parbula', lessonSlug: 'quadratic-function-4' }),
    ).resolves.toEqual({
      path: '/courses/----/chapters/chapter_2-copy-a4c76f/lessons/------308067',
      permanent: true,
    })
  })

  it('falls back to the course page when the mapped replacement is not visible', async () => {
    queryCourseMock.mockResolvedValue(liveCourse('parbula'))

    await expect(
      lessonSlugFallback({ courseSlug: 'parbula', lessonSlug: 'trapezoid-1' }),
    ).resolves.toEqual({ path: '/courses/parbula', permanent: false })
  })

  it('sends an unknown slug to the course page (temporary)', async () => {
    queryCourseMock.mockResolvedValue(liveCourse('7th_grade_math'))

    await expect(
      lessonSlugFallback({
        courseSlug: '7th_grade_math',
        lessonSlug: 'cartesian-coordinate-system',
        locale: 'he',
        searchParams: { from: 'teacher' },
      }),
    ).resolves.toEqual({ path: '/courses/7th_grade_math', permanent: false })
    expect(queryLessonBySlugMock).not.toHaveBeenCalled()
    expect(queryCourseMock).toHaveBeenCalledWith({ slug: '7th_grade_math', locale: 'he' })
  })

  it("sends the archived ח' בסיס course (`7`) to course-8", async () => {
    await expect(
      lessonSlugFallback({ courseSlug: '7', lessonSlug: 'some-archived-lesson' }),
    ).resolves.toEqual({ path: '/courses/course-8', permanent: false })
    expect(queryCourseMock).not.toHaveBeenCalled()
  })

  it('returns null for an unknown slug in an unknown or archived course, so the route 404s', async () => {
    await expect(
      lessonSlugFallback({ courseSlug: '----4----471-old', lessonSlug: 'no-such-lesson' }),
    ).resolves.toBeNull()
  })

  it('does not treat Object.prototype names as map entries', async () => {
    await expect(
      lessonSlugFallback({ courseSlug: 'gone', lessonSlug: 'constructor' }),
    ).resolves.toBeNull()
    expect(queryLessonBySlugMock).not.toHaveBeenCalled()
  })
})
