/**
 * The home view's "השיעורים הבאים" (with the current month): the main lesson,
 * the exam reminder when there is one, and the lesson views (recommended / by
 * date / by topic, see CourseLessonViews).
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import type { ReactNode } from 'react'

import { useTranslations } from '@/ui/web/providers/I18n'

import { useMonthName } from './useMonthName'

interface CourseNextUpProps {
  /** The main lesson card and the exam row. */
  lead: ReactNode
  /** The lesson views; null when there is no lesson to open yet. */
  views: ReactNode
}

export function CourseNextUp({ lead, views }: CourseNextUpProps) {
  const t = useTranslations('coursePage.hub.next')
  const month = useMonthName()

  return (
    <section className="next-up" aria-labelledby="next-up-title">
      <div className="section-head">
        <h2 id="next-up-title">{t('heading')}</h2>
        <span suppressHydrationWarning>{month}</span>
      </div>
      {lead}
      {views ?? <p className="hub-empty">{t('empty')}</p>}
    </section>
  )
}
