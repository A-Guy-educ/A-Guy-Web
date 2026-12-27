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

import { Check } from 'lucide-react'
import { type Ref, useEffect, useRef } from 'react'

import { SystemLink } from '@/infra/loading/components/SystemLink'
import { cn } from '@/infra/utils/ui'
import { useTranslations } from '@/ui/web/providers/I18n'

import { buildLessonHref } from '../CourseComposer/courseComposerLinks'
import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { trackLessonOpen } from '../LessonListTab/trackLessonOpen'
import { ActivityIcon, RowChevron } from './ActivityIcon'
import { ACTIVITY_BY_LESSON_TYPE, type ProgressMap, percentOf } from './courseHubTypes'
import { bareLessonTitle } from './useLessonLabel'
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
  const tHub = useTranslations('coursePage.hub')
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
          <ol ref={listRef} className="class-rows" aria-label={t('listLabel')}>
            {lessons.map((node, index) => {
              const href = buildLessonHref(node, courseSlug)
              if (!href) return null
              const isCurrent = node === current
              const lessonPercent = percentOf(progress, node)
              const isDone = lessonPercent >= 100
              const activity = ACTIVITY_BY_LESSON_TYPE[node.lessonType]
              return (
                <li key={node.lesson.id} ref={isCurrent ? currentRef : undefined}>
                  <SystemLink
                    href={href}
                    className={cn(
                      'class-row',
                      `kind-${activity}`,
                      isDone && 'done',
                      isCurrent && 'current',
                    )}
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => trackLessonOpen(node.lesson, courseSlug)}
                  >
                    <span className="class-row-seq">{String(index + 1).padStart(2, '0')}</span>
                    <ActivityIcon activity={activity} />
                    <span className="class-row-title">
                      {isCurrent && <span className="class-row-current">{t('current')}</span>}
                      {bareLessonTitle(node)}
                      <span className="class-row-kind">
                        {tHub(`kindSuffix.${node.lessonType}`)}
                      </span>
                    </span>
                    <span className="class-row-stage">
                      {isCurrent ? (
                        <>
                          <span className="class-row-continue">
                            {lessonPercent > 0 ? tHub('main.continueAction') : t('start')}
                            <RowChevron />
                          </span>
                          <small>
                            {tHub('main.percentDone').replace('{percent}', String(lessonPercent))}
                          </small>
                        </>
                      ) : isDone ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('done')}
                        </>
                      ) : (
                        <span className="class-row-percent">{lessonPercent}%</span>
                      )}
                    </span>
                    {!isCurrent && <RowChevron />}
                  </SystemLink>
                </li>
              )
            })}
          </ol>
        </>
      )}
    </section>
  )
}
