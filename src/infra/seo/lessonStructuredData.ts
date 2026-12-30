/**
 * Schema.org data for a lesson page. Only facts the page already shows a guest.
 *
 * @fileType utility
 * @domain seo
 * @ai-summary BreadcrumbList + LearningResource JSON-LD for lesson pages
 */

import { getBrand } from '@/brands'
import type { AccessType } from '@/infra/auth/access-types'
import {
  type Chapter,
  type Course,
  DEFAULT_CONTENT_LOCALE,
  type Lesson,
} from '@/infra/types/content'

interface LessonStructuredDataInput {
  lesson: Lesson
  chapter: Chapter
  course: Course
  accessType: AccessType
  /** The lesson's meta description. */
  description: string
  coursePath: string
  chapterPath: string
  /** Same path as the page's canonical link. */
  lessonPath: string
}

export function lessonStructuredData({
  lesson,
  chapter,
  course,
  accessType,
  description,
  coursePath,
  chapterPath,
  lessonPath,
}: LessonStructuredDataInput) {
  const host = getBrand().config.host.replace(/\/$/, '')
  const crumbs = [
    { name: course.title, path: coursePath },
    { name: chapter.title, path: chapterPath },
    { name: lesson.title, path: lessonPath },
  ]
  const topic = lesson.topic?.trim()
  const level = course.courseLabel?.trim()

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map(({ name, path }, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: name.trim(),
          item: `${host}${path}`,
        })),
      },
      {
        '@type': 'LearningResource',
        name: lesson.title.trim(),
        description,
        url: `${host}${lessonPath}`,
        inLanguage: course.locale ?? DEFAULT_CONTENT_LOCALE,
        isAccessibleForFree: accessType !== 'paid',
        ...(level ? { educationalLevel: level } : {}),
        ...(topic ? { about: { '@type': 'Thing', name: topic } } : {}),
      },
    ],
  }
}
