/**
 * The top of the exam view: set a new exam, the upcoming one, and the prep
 * plan (see ExamPrepPlan).
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import type { PlanCourse } from '@/app/(frontend)/study-plan/_components/planLessons'
import type { ExamDate } from '@/client/state/localStorage/examDates'
import { useTranslations } from '@/ui/web/providers/I18n'

import { AddExamDialog } from '../AddExamDialog'
import { ActivityIcon, RowChevron } from './ActivityIcon'
import { CourseExamRow } from './CourseExamRow'
import { ExamPrepPlan } from './ExamPrepPlan'

interface CourseExamPrepProps {
  nearestExam: ExamDate | null
  daysUntil: number | null
  onAddExam: (exam: ExamDate) => void
  planCourse: PlanCourse
  isSignedIn: boolean
  loginHref: string
}

export function CourseExamPrep({
  nearestExam,
  daysUntil,
  onAddExam,
  planCourse,
  isSignedIn,
  loginHref,
}: CourseExamPrepProps) {
  const t = useTranslations('coursePage.hub.mode')

  return (
    <div className="exam-prep">
      <AddExamDialog
        onAdd={onAddExam}
        trigger={
          <button type="button" className="exam-row kind-exam">
            <ActivityIcon activity="exam" />
            <span className="exam-row-copy">
              <strong>{t('newExam')}</strong>
            </span>
            <RowChevron />
          </button>
        }
      />
      {nearestExam && daysUntil !== null && (
        <CourseExamRow exam={nearestExam} daysUntil={daysUntil} />
      )}
      <ExamPrepPlan course={planCourse} isSignedIn={isSignedIn} loginHref={loginHref} />
    </div>
  )
}
