/**
 * One numbered lesson row: class mode's "השיעורים שלי" and the course page's
 * lesson views (CourseLessonViews). Its number in the list, its kind, how far
 * the student got, and — in the by-date view — its plan slot. The student's
 * current lesson stands out with its own continue button.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import { Check } from 'lucide-react'
import type { Ref } from 'react'

import { SystemLink } from '@/infra/loading/components/SystemLink'
import { cn } from '@/infra/utils/ui'
import { useTranslations } from '@/ui/web/providers/I18n'

import { buildLessonHref } from '../CourseComposer/courseComposerLinks'
import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { trackLessonOpen } from '../LessonListTab/trackLessonOpen'
import { ActivityIcon, RowChevron } from './ActivityIcon'
import { ACTIVITY_BY_LESSON_TYPE } from './courseHubTypes'
import { bareLessonTitle } from './useLessonLabel'

interface ClassLessonRowProps {
  node: LessonSearchNode
  /** 1-based place in the full list, the same in every view. */
  seq: number
  percent: number
  isCurrent: boolean
  courseSlug: string
  /** The plan slot ("דצמבר, שבוע 4"), shown in the by-date view. */
  dateLabel?: string
  ref?: Ref<HTMLLIElement>
}

export function ClassLessonRow({
  node,
  seq,
  percent,
  isCurrent,
  courseSlug,
  dateLabel,
  ref,
}: ClassLessonRowProps) {
  const t = useTranslations('coursePage.hub.class')
  const tHub = useTranslations('coursePage.hub')
  const href = buildLessonHref(node, courseSlug)
  if (!href) return null
  const isDone = percent >= 100
  const activity = ACTIVITY_BY_LESSON_TYPE[node.lessonType]

  return (
    <li ref={ref}>
      <SystemLink
        href={href}
        className={cn('class-row', `kind-${activity}`, isDone && 'done', isCurrent && 'current')}
        aria-current={isCurrent ? 'step' : undefined}
        onClick={() => trackLessonOpen(node.lesson, courseSlug)}
      >
        <span className="class-row-seq">{String(seq).padStart(2, '0')}</span>
        <ActivityIcon activity={activity} />
        <span className="class-row-title">
          {isCurrent && <span className="class-row-current">{t('current')}</span>}
          {bareLessonTitle(node)}
          <span className="class-row-kind">{tHub(`kindSuffix.${node.lessonType}`)}</span>
          {dateLabel !== undefined && <span className="class-row-date">{dateLabel}</span>}
        </span>
        <span className="class-row-stage">
          {isCurrent ? (
            <>
              <span className="class-row-continue">
                {percent > 0 ? tHub('main.continueAction') : t('start')}
                <RowChevron />
              </span>
              <small>{tHub('main.percentDone').replace('{percent}', String(percent))}</small>
            </>
          ) : isDone ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {t('done')}
            </>
          ) : (
            <span className="class-row-percent">{percent}%</span>
          )}
        </span>
        {!isCurrent && <RowChevron />}
      </SystemLink>
    </li>
  )
}
