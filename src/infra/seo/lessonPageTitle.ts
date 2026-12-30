/**
 * The lesson page's `<title>`, before the layout adds "| A-Guy".
 *
 * Admin writes `meta.title` as a finished title: "<lesson> – כיתה י׳ – 4 יח״ל | A‑Guy".
 * The brand comes off because the layout template adds it, and the course is only
 * added when the title doesn't already say which grade or exam it is for.
 *
 * @fileType utility
 * @domain seo
 * @ai-summary Builds the lesson <title> so the brand and the grade each appear once
 */

import { getBrand } from '@/brands'
import type { Course, Lesson } from '@/infra/types/content'

/** Whole words, so "תרגילים יסודיים" doesn't count as naming a level. */
const NAMES_A_LEVEL = /(?<![א-ת])ל?(?:כיתה|שאלון|יסודי)(?![א-ת])|יח["״”'׳]+ל/

/** "A‑Guy" (non-breaking hyphen), "A-Guy" and "Aguy" are the same brand, as is one with direction marks. */
function brandKey(value: string): string {
  return value.replace(/[\s\u200e\u200f\u2010-\u2015-]/g, '').toLowerCase()
}

function withoutBrandSuffix(title: string): string {
  const separator = title.lastIndexOf('|')
  if (separator < 0) return title
  const suffix = title.slice(separator + 1)
  return brandKey(suffix) === brandKey(getBrand().config.name) ? title.slice(0, separator) : title
}

export function lessonPageTitle(lesson: Lesson, course: Course): string {
  const metaTitle = withoutBrandSuffix(lesson.meta?.title ?? '').trim()
  if (metaTitle && NAMES_A_LEVEL.test(metaTitle)) return metaTitle
  return `${metaTitle || lesson.title.trim()} - ${course.title.trim()}`
}
