import { resolveAccessType } from '@/infra/auth/access-types'
import type { Course, Lesson } from '@/infra/types/content'

import { isSoonActive } from './isSoonActive'

export interface ChapterLessonLink {
  id: string
  title: string
  href: string
}

const MAX_LINKS = 8

function chapterIdOf(lesson: Lesson): string | null {
  const { chapter } = lesson
  return (typeof chapter === 'object' ? chapter?.id : chapter) ?? null
}

/**
 * Links to other lessons of the same chapter, for the lesson landing.
 *
 * Takes the lessons that follow this one, wrapping to the start of the chapter,
 * so in a long chapter every lesson is linked from the same number of pages
 * rather than only the first few. Shown in chapter order. Paid and "coming
 * soon" lessons are left out: a guest can't open them.
 */
export function chapterLessonLinks({
  courseLessons,
  current,
  course,
  chapterPath,
  hiddenLessonIds,
}: {
  /** The course's lessons in course order, chapters populated. */
  courseLessons: Lesson[]
  current: Lesson
  course: Course
  chapterPath: string
  hiddenLessonIds: ReadonlySet<string>
}): ChapterLessonLink[] {
  const chapterId = chapterIdOf(current)
  const chapterLessons = courseLessons.filter((lesson) => chapterIdOf(lesson) === chapterId)
  const currentIndex = chapterLessons.findIndex((lesson) => lesson.id === current.id)
  const following = [
    ...chapterLessons.slice(currentIndex + 1),
    ...chapterLessons.slice(0, Math.max(currentIndex, 0)),
  ]
  const picked = new Set(
    following
      .filter(
        (lesson) =>
          lesson.slug &&
          !hiddenLessonIds.has(lesson.id) &&
          !isSoonActive(lesson) &&
          resolveAccessType(lesson.accessType, course.accessType) !== 'paid',
      )
      .slice(0, MAX_LINKS)
      .map((lesson) => lesson.id),
  )

  return chapterLessons
    .filter((lesson) => picked.has(lesson.id))
    .map((lesson) => ({
      id: lesson.id,
      title: lesson.title.trim(),
      href: `${chapterPath}/lessons/${encodeURIComponent(lesson.slug!)}`,
    }))
}
