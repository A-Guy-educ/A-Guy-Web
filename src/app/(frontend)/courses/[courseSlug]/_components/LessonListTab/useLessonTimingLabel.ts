/**
 * @fileType hook
 * @domain frontend
 * @pattern lesson-roadmap-timing
 * @ai-summary A lesson's slot in the school year as the lesson rows show it ("דצמבר, שבוע 4"), from Admin's yearly plan. Month names come from Intl in the page's language, like useMonthName; plus the plan's slot for today, null in July and August.
 */

'use client'

import { useCallback, useMemo } from 'react'

import { type RecommendedTiming, recommendedTimingOf } from '@/server/constants/recommended-timing'
import { useLocale, useTranslations } from '@/ui/web/providers/I18n'

import { formatMessage } from './formatMessage'

export function useLessonTimingLabel(): (timing: RecommendedTiming) => string {
  const locale = useLocale()
  const t = useTranslations('coursePage')
  return useCallback(
    (timing: RecommendedTiming) => {
      const month = new Intl.DateTimeFormat(locale === 'he' ? 'he-IL' : 'en-US', {
        month: 'long',
      }).format(new Date(2000, Number(timing.month) - 1, 1))
      return formatMessage(t('roadmapLessonTiming'), { month, week: timing.week })
    },
    [locale, t],
  )
}

/** Today's slot in the plan, read once per mount. */
export function useTimingNow(): RecommendedTiming | null {
  return useMemo(() => recommendedTimingOf(new Date()), [])
}
