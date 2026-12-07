/**
 * The four actions, each in its activity's fixed color: homework, an exam,
 * learning from scratch, practising a topic. The chosen one stays pressed;
 * pressing it again goes back to the home view.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import { useTranslations } from '@/ui/web/providers/I18n'

import { ActivityIcon } from './ActivityIcon'
import { ACTIVITY_BY_ACTION, COURSE_HUB_ACTIONS, type CourseHubAction } from './courseHubTypes'

interface CourseActionGridProps {
  active: CourseHubAction | null
  onSelect: (action: CourseHubAction) => void
}

export function CourseActionGrid({ active, onSelect }: CourseActionGridProps) {
  const t = useTranslations('coursePage.hub')

  return (
    <section className="hub-actions" aria-label={t('actionsLabel')}>
      {COURSE_HUB_ACTIONS.map((action) => {
        const activity = ACTIVITY_BY_ACTION[action]
        return (
          <button
            key={action}
            type="button"
            className={`hub-action kind-${activity}`}
            aria-pressed={active === action}
            onClick={() => onSelect(action)}
          >
            <ActivityIcon activity={activity} />
            <span className="hub-action-name">{t(`actions.${action}`)}</span>
          </button>
        )
      })}
    </section>
  )
}
