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

export function useLessonLabel(): (node: LessonSearchNode) => string {
  const t = useTranslations('coursePage.hub.kindSuffix')
  return useCallback(
    (node: LessonSearchNode) =>
      `${node.lesson.title.replace(TRAILING_KIND, '')} - ${t(node.lessonType)}`,
    [t],
  )
}
