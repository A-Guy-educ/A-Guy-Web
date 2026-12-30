/**
 * Class mode's "השיעורים שלי", as in the course-date demo: how many of the
 * class's lessons are done, then the lessons in one of three views — the
 * teacher's recommendations, by date, or by topic (ClassLessonViews). The
 * student's current lesson stands out wherever it appears.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import type { Ref } from 'react'

import type { RecExam } from '@/lib/lesson-recommendations/types'
import { useTranslations } from '@/ui/web/providers/I18n'

import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { ClassLessonViews } from './ClassLessonViews'
import { type ProgressMap, percentOf } from './courseHubTypes'
import { useMonthName } from './useMonthName'

interface CourseClassLessonsProps {
  lessons: LessonSearchNode[]
  current: LessonSearchNode | null
  progress: ProgressMap
  courseSlug: string
  /** Today's school week (see schoolWeekInIsrael). */
  week: number
  parallelTopics?: string[] | null
  exam: RecExam | null
  /** What the student typed in the chat box above. */
  query: string
  onClearSearch: () => void
  ref?: Ref<HTMLElement>
}

export function CourseClassLessons({
  lessons,
  current,
  progress,
  courseSlug,
  week,
  parallelTopics,
  exam,
  query,
  onClearSearch,
  ref,
}: CourseClassLessonsProps) {
  const t = useTranslations('coursePage.hub.class')
  const month = useMonthName()

  const total = lessons.length
  const done = lessons.filter((node) => percentOf(progress, node) >= 100).length
  const percent = total ? Math.round((done / total) * 100) : 0

  return (
    <section ref={ref} className="next-up class-lessons" aria-labelledby="class-lessons-title">
      <div className="section-head">
        <h2 id="class-lessons-title">{t('heading')}</h2>
        <span suppressHydrationWarning>{month}</span>
      </div>
      {total === 0 ? (
        <p className="hub-empty">{t('empty')}</p>
      ) : (
        <>
          <div className="class-progress">
            <span>
              <b>
                {t('progress').replace('{done}', String(done)).replace('{total}', String(total))}
              </b>
              {' · '}
              {t('left').replace('{count}', String(total - done))}
            </span>
            <span className="class-progress-percent">{percent}%</span>
          </div>
          <div
            className="class-progress-track"
            role="progressbar"
            aria-label={t('progressLabel')}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <i style={{ width: `${percent}%` }} />
          </div>
          <ClassLessonViews
            lessons={lessons}
            current={current}
            progress={progress}
            courseSlug={courseSlug}
            week={week}
            parallelTopics={parallelTopics}
            exam={exam}
            query={query}
            onClearSearch={onClearSearch}
          />
        </>
      )}
    </section>
  )
}
