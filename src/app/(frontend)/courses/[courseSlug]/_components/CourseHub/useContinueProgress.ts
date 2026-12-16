/**
 * The progress the course page's own lessons (main lesson, upcoming list, the
 * actions' lists) read: the server-rendered map, with each lesson's
 * last-opened time and percent re-read on mount. Pressing back from a lesson
 * can restore the course page from the router cache, whose map predates the
 * lesson just opened; the fresh read makes that lesson count straight away.
 * The percent is the best of the server map, the Progress API and the chat
 * view's local record — the same sources the chapter list merges.
 *
 * @fileType hook
 * @domain frontend
 */
'use client'

import { useMemo } from 'react'

import { useChatProgressMap } from '@/client/hooks/useChatProgressMap'
import { useProgressMap } from '@/client/hooks/useProgressMap'
import type { Lesson } from '@/infra/types/content'
import type { LessonProgress } from '../types'

export function useContinueProgress(
  lessons: Lesson[],
  /** The course's progress bucket — `course.courseLabel`, as the page reads it. */
  courseLabel: string,
  serverMap: Record<string, LessonProgress>,
): Record<string, LessonProgress> {
  const lessonIds = useMemo(() => lessons.map((lesson) => lesson.id), [lessons])
  const { progressMap, lastAccessedMap } = useProgressMap({
    recordType: 'lesson',
    recordIds: lessonIds,
    // The server reads the 'default' bucket for a course without a label.
    gradeLevel: courseLabel || 'default',
  })
  const { chatProgressMap } = useChatProgressMap(lessonIds)

  return useMemo(() => {
    const merged = { ...serverMap }
    const ids = new Set([
      ...Object.keys(lastAccessedMap),
      ...Object.keys(progressMap),
      ...Object.keys(chatProgressMap),
    ])
    for (const lessonId of ids) {
      const known = merged[lessonId] ?? { completed: 0, total: 0, percent: 0 }
      const openedAt = lastAccessedMap[lessonId]
      merged[lessonId] = {
        ...known,
        percent: Math.max(
          known.percent,
          progressMap[lessonId] ?? 0,
          chatProgressMap[lessonId] ?? 0,
        ),
        ...(openedAt && (!known.lastOpenedAt || openedAt > known.lastOpenedAt)
          ? { lastOpenedAt: openedAt }
          : {}),
      }
    }
    return merged
  }, [lastAccessedMap, progressMap, chatProgressMap, serverMap])
}
