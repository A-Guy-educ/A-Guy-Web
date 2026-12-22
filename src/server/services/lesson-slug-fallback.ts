/**
 * Old lesson links whose slug no longer matches a visible lesson: the lesson
 * was archived in the 2026-12-20 restructure, or the slug was only live
 * 2026-12-20..22 before Admin gave the lesson back its original slug.
 */
import type { ContentLocale } from '@/infra/types/content'
import {
  canonicalLessonPath,
  toQueryString,
  type PageSearchParams,
} from '@/lib/lessons/canonicalLessonPath'
import lessonSlugRedirects from '@/lib/lessons/lessonSlugRedirects.json'
import { queryCourseBySlugWithFallback } from '@/server/repos/queries/courses'
import { queryLessonBySlug } from '@/server/repos/queries/lessons'

/** Old lesson slug → the slug of the live lesson that replaces it. A Map, so `constructor` etc. miss. */
const REPLACEMENT_SLUGS = new Map<string, string>(Object.entries(lessonSlugRedirects))

/** Archived course slug → the course its students moved to (ח' בסיס → ח' מתקדם). */
const SUCCESSOR_COURSES = new Map<string, string>([['7', 'course-8']])

export interface LessonSlugFallback {
  path: string
  /** The replacement lesson is for good; the course page is only a stopgap. */
  permanent: boolean
}

function decodeSlug(slug: string): string {
  try {
    return decodeURIComponent(slug)
  } catch {
    return slug
  }
}

async function replacementLessonPath(lessonSlug: string): Promise<string | null> {
  const replacementSlug = REPLACEMENT_SLUGS.get(decodeSlug(lessonSlug))
  if (!replacementSlug) return null
  const replacement = await queryLessonBySlug({ slug: replacementSlug })
  return replacement ? canonicalLessonPath(replacement) : null
}

async function coursePagePath(courseSlug: string, locale?: ContentLocale): Promise<string | null> {
  const successor = SUCCESSOR_COURSES.get(decodeSlug(courseSlug))
  if (successor) return `/courses/${successor}`
  const { course } = await queryCourseBySlugWithFallback({ slug: courseSlug, locale })
  return course?.slug ? `/courses/${encodeURIComponent(course.slug)}` : null
}

/**
 * Where to send a lesson URL whose slug matches no visible lesson: the live
 * lesson that replaced it (permanent, keeping the query string), else the
 * URL's course page (temporary). Null when neither exists; the route 404s.
 */
export async function lessonSlugFallback({
  courseSlug,
  lessonSlug,
  locale,
  searchParams = {},
}: {
  courseSlug: string
  lessonSlug: string
  locale?: ContentLocale
  searchParams?: PageSearchParams
}): Promise<LessonSlugFallback | null> {
  const lessonPath = await replacementLessonPath(lessonSlug)
  if (lessonPath) return { path: `${lessonPath}${toQueryString(searchParams)}`, permanent: true }

  const coursePath = await coursePagePath(courseSlug, locale)
  return coursePath ? { path: coursePath, permanent: false } : null
}
