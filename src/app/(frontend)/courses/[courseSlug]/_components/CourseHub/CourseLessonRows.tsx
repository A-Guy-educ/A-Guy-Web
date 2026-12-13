/**
 * The course page's lesson rows: the activity icon, the title ending in its
 * kind ("משוואת ישר - לימוד") in the activity's color, how much is done, and
 * a link straight into the lesson. Used by "השיעורים הבאים" and the
 * learn / practice / exam lists.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import { SystemLink } from '@/infra/loading/components/SystemLink'
import { cn } from '@/infra/utils/ui'
import { useTranslations } from '@/ui/web/providers/I18n'

import { buildLessonHref } from '../CourseComposer/courseComposerLinks'
import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { trackLessonOpen } from '../LessonListTab/trackLessonOpen'
import { ActivityIcon, RowChevron } from './ActivityIcon'
import { ACTIVITY_BY_LESSON_TYPE, type ProgressMap, percentOf } from './courseHubTypes'
import { useLessonLabel } from './useLessonLabel'

interface CourseLessonRowsProps {
  nodes: LessonSearchNode[]
  progress: ProgressMap
  courseSlug: string
}

export function CourseLessonRows({ nodes, progress, courseSlug }: CourseLessonRowsProps) {
  const t = useTranslations('coursePage.hub')
  const lessonLabel = useLessonLabel()

  return (
    <ul className="hub-rows">
      {nodes.map((node) => {
        const href = buildLessonHref(node, courseSlug)
        if (!href) return null
        const percent = percentOf(progress, node)
        const activity = ACTIVITY_BY_LESSON_TYPE[node.lessonType]
        return (
          <li key={node.lesson.id}>
            <SystemLink
              href={href}
              className={`hub-row kind-${activity}`}
              onClick={() => trackLessonOpen(node.lesson, courseSlug)}
            >
              <ActivityIcon activity={activity} />
              <span className="hub-row-title">{lessonLabel(node)}</span>
              <span
                className={cn(
                  'hub-row-percent',
                  percent >= 100 && 'done',
                  percent > 0 && percent < 100 && 'started',
                )}
                aria-label={t('main.percentDone').replace('{percent}', String(percent))}
              >
                {percent}%
              </span>
              <RowChevron />
            </SystemLink>
          </li>
        )
      })}
    </ul>
  )
}
