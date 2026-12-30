/**
 * Meta descriptions of course, chapter and lesson pages: the copy Admin wrote
 * if there is any, otherwise a Hebrew sentence made of facts the page shows.
 *
 * @fileType utility
 * @domain seo
 * @ai-summary Meta descriptions for course, chapter and lesson pages, falling back to a Hebrew sentence from title + topic + course
 */

import type { AccessType } from '@/infra/auth/access-types'
import type { Chapter, Course, Lesson } from '@/infra/types/content'

import { toPlainText, truncateAtWord } from './plainText'

/** About what Google shows before it cuts a description itself. */
export const MAX_DESCRIPTION_LENGTH = 150

/** Said by every lesson page ("למידה מונחית · בקצב שלך"), so it holds for lessons without a tutor chat too. */
const CLOSING = 'למידה מונחית, בקצב שלך, ב-A-Guy.'

function firstDescription(candidates: Array<string | null | undefined>, fallback: string): string {
  const text = candidates.map(toPlainText).find(Boolean) ?? fallback
  return truncateAtWord(text, MAX_DESCRIPTION_LENGTH)
}

function lessonSentence(lesson: Lesson, course: Course): string {
  const title = toPlainText(lesson.title)
  const topic = toPlainText(lesson.topic)
  const about = topic && !title.includes(topic) ? `, בנושא ${topic}` : ''
  return `${title}${about}, מתוך הקורס ${toPlainText(course.title)}. ${CLOSING}`
}

export function lessonMetaDescription({
  lesson,
  course,
  accessType,
}: {
  lesson: Lesson
  course: Course
  accessType: AccessType
}): string {
  // A guest on a paid lesson sees none of its landing copy, so neither does the snippet.
  const landingCopy = accessType === 'paid' ? [] : [lesson.intro, lesson.lessonObjective]
  return firstDescription(
    [lesson.meta?.description, lesson.description, ...landingCopy],
    lessonSentence(lesson, course),
  )
}

export function chapterMetaDescription(chapter: Chapter, course: Course): string {
  return firstDescription(
    [chapter.description],
    `${toPlainText(chapter.title)}: כל השיעורים של הפרק, מתוך הקורס ${toPlainText(course.title)}. ${CLOSING}`,
  )
}

export function courseMetaDescription(course: Course): string {
  return firstDescription(
    [course.meta?.description, course.description],
    `${toPlainText(course.title)}: כל השיעורים בקורס, לפי פרקים. ${CLOSING}`,
  )
}
