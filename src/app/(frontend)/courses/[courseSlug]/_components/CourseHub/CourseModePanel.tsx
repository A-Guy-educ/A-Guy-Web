/**
 * Under the learn / practice / exam buttons: that kind's lessons recommended
 * now, shown at once, before anything is typed. Typing in the composer above
 * narrows them to matches; "כל השיעורים" opens all of them by chapter. The
 * exam view adds setting a new exam, the upcoming one and the prep plan.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import { useState, type ReactNode } from 'react'

import { useTranslations } from '@/ui/web/providers/I18n'

import { matchLessons } from '../CourseComposer/scoreLessonMatch'
import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { CourseLessonRows } from './CourseLessonRows'
import {
  LESSON_TYPE_BY_ACTION,
  type LessonAction,
  type ProgressMap,
  isOpenable,
} from './courseHubTypes'
import { rankModeLessons } from './rankModeLessons'
import { useMonthName } from './useMonthName'

const SEARCH_LIMIT = 20

interface CourseModePanelProps {
  action: LessonAction
  nodes: LessonSearchNode[]
  progress: ProgressMap
  anchor: LessonSearchNode | null
  courseSlug: string
  /** What the student typed in the composer. */
  query: string
  /** That kind's lessons by chapter, for "כל השיעורים". */
  browseContent: ReactNode
  /** Shown above the list while nothing is typed (the exam view's extras). */
  extras?: ReactNode
}

export function CourseModePanel({
  action,
  nodes,
  progress,
  anchor,
  courseSlug,
  query,
  browseContent,
  extras,
}: CourseModePanelProps) {
  const t = useTranslations('coursePage.hub.mode')
  const month = useMonthName()
  const [browsing, setBrowsing] = useState(false)
  const type = LESSON_TYPE_BY_ACTION[action]
  const searching = query.trim().length > 0

  const lessons = searching
    ? matchLessons(
        nodes.filter((n) => n.lessonType === type && isOpenable(n)),
        query,
        SEARCH_LIMIT,
      )
    : rankModeLessons({ nodes, progress, type, anchor })

  const heading = searching ? t('results') : browsing ? t(`all.${action}`) : t('recommended')
  const sub = searching ? t('resultCount').replace('{count}', String(lessons.length)) : month

  return (
    <section className="mode-panel" aria-labelledby="mode-panel-title">
      {!searching && extras}
      <div className="section-head">
        <h2 id="mode-panel-title">{heading}</h2>
        <span suppressHydrationWarning>{sub}</span>
      </div>
      {browsing && !searching ? (
        browseContent
      ) : lessons.length > 0 ? (
        <CourseLessonRows nodes={lessons} progress={progress} courseSlug={courseSlug} />
      ) : (
        <p className="hub-empty">{t('noResults')}</p>
      )}
      {!searching && (
        <button type="button" className="browse-toggle" onClick={() => setBrowsing((b) => !b)}>
          {browsing ? t('backToRecommended') : t('browseAll')}
        </button>
      )}
    </section>
  )
}
