/**
 * The upcoming exam as a row: "בחינה ב־13 בדצמבר", its name, and how long is
 * left. On the home view it opens the exam preparation.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import type { ExamDate } from '@/client/state/localStorage/examDates'
import { getExamCountdownLabel } from '@/ui/web/header/SignedInBar/ExamCountdownLink'
import { useLocale, useTranslations } from '@/ui/web/providers/I18n'

import { ActivityIcon, RowChevron } from './ActivityIcon'

interface CourseExamRowProps {
  exam: ExamDate
  daysUntil: number
  /** Without it the row is shown, not pressed (already on the exam view). */
  onOpen?: () => void
}

export function CourseExamRow({ exam, daysUntil, onOpen }: CourseExamRowProps) {
  const t = useTranslations('coursePage.hub')
  const tHeader = useTranslations('common.header')
  const locale = useLocale()
  const date = new Intl.DateTimeFormat(locale === 'he' ? 'he-IL' : 'en-US', {
    day: 'numeric',
    month: 'long',
  }).format(new Date(`${exam.date}T00:00:00`))

  const content = (
    <>
      <ActivityIcon activity="exam" />
      <span className="exam-row-copy">
        <strong>{t('examOn').replace('{date}', date)}</strong>
        {exam.label && <small>{exam.label}</small>}
      </span>
      <span className="exam-row-when">
        {getExamCountdownLabel(daysUntil, tHeader)}
        {onOpen && <RowChevron />}
      </span>
    </>
  )

  return onOpen ? (
    <button type="button" className="exam-row kind-exam" onClick={onOpen}>
      {content}
    </button>
  ) : (
    <div className="exam-row kind-exam">{content}</div>
  )
}
