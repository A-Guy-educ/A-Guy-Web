/**
 * Class mode's greeting: the teacher's photo, "היי Guy, טוב שחזרת!", a word on
 * the last lesson when there is one, and a link straight into the student's
 * current lesson — "השלם את השיעור:" once started, "התחל את השיעור:" before.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import type { ReactNode } from 'react'

import { SystemLink } from '@/infra/loading/components/SystemLink'
import { cn } from '@/infra/utils/ui'
import type { TeacherPersona } from '@/ui/web/privateLesson/teacherPersonas'
import { useTranslations } from '@/ui/web/providers/I18n'

import { buildLessonHref } from '../CourseComposer/courseComposerLinks'
import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { trackLessonOpen } from '../LessonListTab/trackLessonOpen'
import { RowChevron } from './ActivityIcon'
import { bareLessonTitle } from './useLessonLabel'

interface CourseClassWelcomeProps {
  persona: TeacherPersona
  /** Until the student's teacher is known the photo stays hidden rather than show the default one. */
  teacherPending: boolean
  studentName: string | null
  returning: boolean
  current: LessonSearchNode | null
  currentStarted: boolean
  courseSlug: string
  /** The teacher's line about the last lesson (TeacherFeedbackLine), under the greeting. */
  feedback?: ReactNode
}

export function CourseClassWelcome({
  persona,
  teacherPending,
  studentName,
  returning,
  current,
  currentStarted,
  courseSlug,
  feedback,
}: CourseClassWelcomeProps) {
  const tTeacher = useTranslations('coursePage.hub.teacher')
  const t = useTranslations('coursePage.hub.class')
  const helloKey = `${returning ? 'hello' : 'helloNew'}${studentName ? '' : 'Anonymous'}`
  const href = current ? buildLessonHref(current, courseSlug) : null

  return (
    <section className={cn('teacher-row', teacherPending && 'teacher-pending')}>
      <span className="pl-avatar" data-teacher={persona} aria-hidden="true" />
      <div className="teacher-copy">
        <h2 className="teacher-hello">{tTeacher(helloKey).replace('{name}', studentName ?? '')}</h2>
        {feedback}
        {current && href && (
          <SystemLink
            href={href}
            className="next-link"
            onClick={() => trackLessonOpen(current.lesson, courseSlug)}
          >
            <span>
              {currentStarted ? t('finishLesson') : t('startLesson')}{' '}
              <strong>{bareLessonTitle(current)}</strong>
            </span>
            <RowChevron />
          </SystemLink>
        )}
      </div>
    </section>
  )
}
