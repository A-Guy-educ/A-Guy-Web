/**
 * The home view's "השיעורים הבאים" (with the current month): the main lesson,
 * the exam reminder when there is one, the lesson views (recommended / by date
 * / by topic, see CourseLessonViews), and "כל השיעורים בקורס", which swaps
 * the views for the whole course in place.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import type { ReactNode } from 'react'

import { useTranslations } from '@/ui/web/providers/I18n'

import { RowChevron } from './ActivityIcon'
import { useMonthName } from './useMonthName'

interface CourseNextUpProps {
  /** The main lesson card and the exam row. */
  lead: ReactNode
  /** The lesson views; null when there is no lesson to open yet. */
  views: ReactNode
  fullCourse: boolean
  onToggleFullCourse: () => void
  /** What "כל השיעורים בקורס" shows: the course's chapters. */
  fullCourseContent: ReactNode
  learnedCount: number
  learningTotal: number
}

export function CourseNextUp({
  lead,
  views,
  fullCourse,
  onToggleFullCourse,
  fullCourseContent,
  learnedCount,
  learningTotal,
}: CourseNextUpProps) {
  const t = useTranslations('coursePage.hub.next')
  const month = useMonthName()

  return (
    <section className="next-up" aria-labelledby="next-up-title">
      <div className="section-head">
        <h2 id="next-up-title">{fullCourse ? t('allLessons') : t('heading')}</h2>
        <span suppressHydrationWarning>
          {fullCourse
            ? t('learnedOf')
                .replace('{done}', String(learnedCount))
                .replace('{total}', String(learningTotal))
            : month}
        </span>
      </div>
      {lead}
      {fullCourse ? fullCourseContent : (views ?? <p className="hub-empty">{t('empty')}</p>)}
      <button type="button" className="all-course" onClick={onToggleFullCourse}>
        {fullCourse ? t('backToNext') : t('allLessons')}
        <RowChevron />
      </button>
    </section>
  )
}
