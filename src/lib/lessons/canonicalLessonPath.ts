import type { Lesson } from '@/infra/types/content'

/** A page's `searchParams`, as Next.js passes them. */
export type PageSearchParams = Record<string, string | string[] | undefined>

interface LessonLocation {
  courseSlug: string
  chapterSlug: string
  lessonSlug: string
}

/** Where the lesson lives now: its own chapter and that chapter's course. */
function lessonLocation(lesson: Lesson): LessonLocation | null {
  const chapter = lesson.chapter && typeof lesson.chapter === 'object' ? lesson.chapter : null
  const course = chapter?.course && typeof chapter.course === 'object' ? chapter.course : null
  if (!lesson.slug || !chapter?.slug || !course?.slug) return null
  return { courseSlug: course.slug, chapterSlug: chapter.slug, lessonSlug: lesson.slug }
}

function locationPath({ courseSlug, chapterSlug, lessonSlug }: LessonLocation): string {
  return `/courses/${encodeURIComponent(courseSlug)}/chapters/${encodeURIComponent(chapterSlug)}/lessons/${encodeURIComponent(lessonSlug)}`
}

/**
 * The lesson's URL from its populated chapter and course. Null unless both are
 * populated and every slug is set.
 */
export function canonicalLessonPath(lesson: Lesson): string | null {
  const location = lessonLocation(lesson)
  return location ? locationPath(location) : null
}

/** Route params may arrive percent-encoded; match either form so a redirect can't loop. */
function slugMatches(urlSlug: string, slug: string): boolean {
  if (urlSlug === slug) return true
  try {
    return decodeURIComponent(urlSlug) === slug
  } catch {
    return false
  }
}

/** `?a=1&b=2` from a page's `searchParams`; empty when there are none. */
export function toQueryString(searchParams: PageSearchParams): string {
  const pairs = Object.entries(searchParams).flatMap(([key, value]) =>
    (Array.isArray(value) ? value : value === undefined ? [] : [value]).map((item) => [key, item]),
  )
  const query = new URLSearchParams(pairs).toString()
  return query ? `?${query}` : ''
}

/**
 * Where to send a lesson URL whose course or chapter is out of date because the
 * lesson moved in Admin: the canonical path, then `tail` (e.g.
 * `/exercises/<slug>`) and the query string. Works from the lesson alone, so an
 * old course that is now archived still redirects.
 *
 * Null when the URL already matches, or when there is no visible lesson with a
 * populated chapter and course to send it to (the route then 404s as before).
 */
export function movedLessonRedirectPath({
  lesson,
  courseSlug,
  chapterSlug,
  tail = '',
  searchParams = {},
}: {
  lesson: Lesson | null
  courseSlug: string
  chapterSlug: string
  tail?: string
  searchParams?: PageSearchParams
}): string | null {
  const location = lesson ? lessonLocation(lesson) : null
  if (!location) return null
  if (
    slugMatches(courseSlug, location.courseSlug) &&
    slugMatches(chapterSlug, location.chapterSlug)
  ) {
    return null
  }
  return `${locationPath(location)}${tail}${toQueryString(searchParams)}`
}
