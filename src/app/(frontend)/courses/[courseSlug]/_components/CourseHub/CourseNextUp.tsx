/**
 * The home view's "השיעורים הבאים" (with the current month): the main lesson,
 * the exam reminder when there is one, the mixed list of what comes next, and
 * "כל השיעורים בקורס", which swaps the list for the whole course in place.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import type { ReactNode } from 'react'

import { useTranslations } from '@/ui/web/providers/I18n'

import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { RowChevron } from './ActivityIcon'
import { CourseLessonRows } from './CourseLessonRows'
import type { ProgressMap } from './courseHubTypes'
import { useMonthName } from './useMonthName'

interface CourseNextUpProps {
  /** The main lesson card and the exam row. */
  lead: ReactNode
  upcoming: LessonSearchNode[]
  progress: ProgressMap
  courseSlug: string
  fullCourse: boolean
  onToggleFullCourse: () => void
  /** What "כל השיעורים בקורס" shows: the course's chapters. */
  fullCourseContent: ReactNode
  learnedCount: number
  learningTotal: number
}

export function CourseNextUp({
  lead,
  upcoming,
  progress,
  courseSlug,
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
      {fullCourse ? (
        fullCourseContent
      ) : upcoming.length > 0 ? (
        <CourseLessonRows nodes={upcoming} progress={progress} courseSlug={courseSlug} />
      ) : (
        <p className="hub-empty">{t('empty')}</p>
      )}
      <button type="button" className="all-course" onClick={onToggleFullCourse}>
        {fullCourse ? t('backToNext') : t('allLessons')}
        <RowChevron />
      </button>
    </section>
  )
}
