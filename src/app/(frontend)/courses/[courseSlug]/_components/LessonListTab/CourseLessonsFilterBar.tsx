/**
 * @fileType component
 * @domain frontend
 * @pattern lesson-roadmap-filter
 * @ai-summary The demo's filter pills above the chapters: all lessons, only the ones the student started, and — when the yearly plan has lessons this month — this month's. Purely presentational — parent owns the state.
 */

'use client'

import { useTranslations } from '@/ui/web/providers/I18n'
import type { FilterMode } from './lessonRoadmapTypes'

interface CourseLessonsFilterBarProps {
  mode: FilterMode
  onChange: (mode: FilterMode) => void
  /** Adds the "this month's lessons" pill; only when some lesson is planned for this month. */
  showThisMonth?: boolean
}

interface Chip {
  key: FilterMode
  label: string
}

export function CourseLessonsFilterBar({
  mode,
  onChange,
  showThisMonth = false,
}: CourseLessonsFilterBarProps) {
  const t = useTranslations('coursePage')
  const chips: Chip[] = [
    { key: 'all', label: t('roadmapFilterAll') },
    ...(showThisMonth ? [{ key: 'thisMonth' as const, label: t('roadmapFilterThisMonth') }] : []),
    { key: 'started', label: t('roadmapFilterStarted') },
  ]

  return (
    <div className="lesson-filters" role="group" aria-label={t('roadmapFilterGroupLabel')}>
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          className="pill"
          onClick={() => onChange(chip.key)}
          aria-pressed={chip.key === mode}
        >
          {chip.label}
        </button>
      ))}
    </div>
  )
}
