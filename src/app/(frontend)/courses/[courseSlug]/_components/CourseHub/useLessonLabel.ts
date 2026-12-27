/**
 * A lesson's title ending in its kind, as the spec asks: "משוואת ישר - לימוד".
 * A title that already ends in a kind keeps one, not two.
 *
 * @fileType hook
 * @domain frontend
 */
'use client'

import { useCallback } from 'react'

import { useTranslations } from '@/ui/web/providers/I18n'

import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'

const TRAILING_KIND = /\s*[-–—:]\s*(לימוד|למידה|תרגול|בחינה|learning|practice|exam)\s*$/iu

/** A lesson's title without a kind it already ends in, for rows that show the kind apart. */
export function bareLessonTitle(node: LessonSearchNode): string {
  return node.lesson.title.replace(TRAILING_KIND, '')
}

export function useLessonLabel(): (node: LessonSearchNode) => string {
  const t = useTranslations('coursePage.hub.kindSuffix')
  return useCallback(
    (node: LessonSearchNode) => `${bareLessonTitle(node)} - ${t(node.lessonType)}`,
    [t],
  )
}
