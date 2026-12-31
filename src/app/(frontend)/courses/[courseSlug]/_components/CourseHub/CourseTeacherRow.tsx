/**
 * The top of the course page: the teacher's photo, a greeting by name, and
 * the teacher's line "הכנתי לך כמה המלצות להיום" (with a word on the last
 * lesson between them when there is one). The photo and the line are
 * the way back to the personal home view from any button or the full course;
 * there is no separate home button.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import type { ReactNode } from 'react'

import { cn } from '@/infra/utils/ui'
import type { TeacherPersona } from '@/ui/web/privateLesson/teacherPersonas'
import { useTranslations } from '@/ui/web/providers/I18n'

import { RowChevron } from './ActivityIcon'

interface CourseTeacherRowProps {
  persona: TeacherPersona
  /** Until the student's teacher is known the photo stays hidden rather than show the default one. */
  teacherPending: boolean
  studentName: string | null
  /** The student has been here before: "טוב שחזרת" rather than "נעים להכיר". */
  returning: boolean
  /** On the home view the line offers the recommendations; elsewhere it leads back to them. */
  atHome: boolean
  onHome: () => void
  /** The teacher's line about the last lesson (TeacherFeedbackLine), under the greeting. */
  feedback?: ReactNode
}

export function CourseTeacherRow({
  persona,
  teacherPending,
  studentName,
  returning,
  atHome,
  onHome,
  feedback,
}: CourseTeacherRowProps) {
  const t = useTranslations('coursePage.hub.teacher')
  const helloKey = `${returning ? 'hello' : 'helloNew'}${studentName ? '' : 'Anonymous'}`
  const backLabel = t('backToRecommendations')

  return (
    <section className={cn('teacher-row', teacherPending && 'teacher-pending')}>
      <button type="button" className="teacher-home" onClick={onHome} aria-label={backLabel}>
        <span className="pl-avatar" data-teacher={persona} />
      </button>
      <div className="teacher-copy">
        <h2 className="teacher-hello">{t(helloKey).replace('{name}', studentName ?? '')}</h2>
        {feedback}
        <button type="button" className="teacher-line" onClick={onHome}>
          {atHome ? t('recommendations') : backLabel}
          <RowChevron />
        </button>
      </div>
    </section>
  )
}
