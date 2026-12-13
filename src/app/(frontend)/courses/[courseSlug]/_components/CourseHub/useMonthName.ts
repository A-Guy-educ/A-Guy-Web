/**
 * This month's name in the page's language ("דצמבר"). The lesson lists show
 * it until lessons are placed on the school year's months.
 *
 * @fileType hook
 * @domain frontend
 */
'use client'

import { useLocale } from '@/ui/web/providers/I18n'

export function useMonthName(): string {
  const locale = useLocale()
  return new Intl.DateTimeFormat(locale === 'he' ? 'he-IL' : 'en-US', { month: 'long' }).format(
    new Date(),
  )
}
