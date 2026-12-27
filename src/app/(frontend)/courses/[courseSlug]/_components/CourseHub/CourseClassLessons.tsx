/**
 * Class mode's only list: the lessons the class's teacher left open, under
 * their chapters, in the same rows as "השיעורים הבאים".
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import type { Ref } from 'react'

import { useTranslations } from '@/ui/web/providers/I18n'

import { CourseLessonRows } from './CourseLessonRows'
import type { ProgressMap } from './courseHubTypes'
import type { ClassLessonGroup } from './groupClassLessons'

interface CourseClassLessonsProps {
  groups: ClassLessonGroup[]
  progress: ProgressMap
  courseSlug: string
  ref?: Ref<HTMLElement>
}

export function CourseClassLessons({ groups, progress, courseSlug, ref }: CourseClassLessonsProps) {
  const t = useTranslations('coursePage.hub.class')
  const count = groups.reduce((sum, group) => sum + group.nodes.length, 0)

  return (
    <section ref={ref} className="next-up" aria-labelledby="class-lessons-title">
      <div className="section-head">
        <h2 id="class-lessons-title">{t('heading')}</h2>
        {count > 0 && <span>{t('count').replace('{count}', String(count))}</span>}
      </div>
      {count === 0 ? (
        <p className="hub-empty">{t('empty')}</p>
      ) : (
        groups.map((group) => (
          <div key={group.chapterSlug} className="mb-content-gap">
            <h3 className="px-1 pb-1 text-body-sm font-bold text-muted-foreground">
              {group.title}
            </h3>
            <CourseLessonRows nodes={group.nodes} progress={progress} courseSlug={courseSlug} />
          </div>
        ))
      )}
    </section>
  )
}
