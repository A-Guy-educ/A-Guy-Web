/**
 * Class mode's "השיעורים שלי", as in the school demo: how many of the class's
 * lessons are done, then one numbered list of every lesson the teacher left
 * open. The current lesson stands out with its own continue button, and the
 * list opens scrolled to it with the lesson before still in view.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import { type Ref, useEffect, useRef } from 'react'

import { useTranslations } from '@/ui/web/providers/I18n'

import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { ClassLessonRow } from './ClassLessonRow'
import { type ProgressMap, percentOf } from './courseHubTypes'
import { useMonthName } from './useMonthName'

interface CourseClassLessonsProps {
  lessons: LessonSearchNode[]
  current: LessonSearchNode | null
  progress: ProgressMap
  courseSlug: string
  ref?: Ref<HTMLElement>
}

/** The gap kept above the lesson before the current one when the list opens. */
const SCROLL_GAP_PX = 7

export function CourseClassLessons({
  lessons,
  current,
  progress,
  courseSlug,
  ref,
}: CourseClassLessonsProps) {
  const t = useTranslations('coursePage.hub.class')
  const month = useMonthName()
  const listRef = useRef<HTMLOListElement>(null)
  const currentRef = useRef<HTMLLIElement>(null)

  const total = lessons.length
  const done = lessons.filter((node) => percentOf(progress, node) >= 100).length
  const percent = total ? Math.round((done / total) * 100) : 0

  useEffect(() => {
    const list = listRef.current
    const row = currentRef.current
    if (!list || !row) return
    const previous = row.previousElementSibling as HTMLElement | null
    list.scrollTop = Math.max(0, row.offsetTop - (previous?.offsetHeight ?? 0) - SCROLL_GAP_PX)
  }, [current])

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
          <ol ref={listRef} className="class-rows scroll" aria-label={t('listLabel')}>
            {lessons.map((node, index) => {
              const isCurrent = node === current
              return (
                <ClassLessonRow
                  key={node.lesson.id}
                  ref={isCurrent ? currentRef : undefined}
                  node={node}
                  seq={index + 1}
                  percent={percentOf(progress, node)}
                  isCurrent={isCurrent}
                  courseSlug={courseSlug}
                />
              )
            })}
          </ol>
        </>
      )}
    </section>
  )
}
