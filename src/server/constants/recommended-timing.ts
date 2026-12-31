/**
 * Recommended time in the school year for a lesson (Admin: Lessons ›
 * recommendedTiming, the yearly plan). Year-agnostic: a month plus a week of
 * that month, reused every school year.
 * Week of month: 1 = days 1–7, 2 = 8–14, 3 = 15–21, 4 = 22–end of month.
 *
 * Values match A-Guy-Admin's src/server/constants/recommended-timing.ts.
 */

/** Calendar month numbers as stored, in school-year order (September → June). */
export const SCHOOL_YEAR_MONTHS = ['9', '10', '11', '12', '1', '2', '3', '4', '5', '6'] as const

export const WEEKS_OF_MONTH = ['1', '2', '3', '4'] as const

export type SchoolYearMonth = (typeof SCHOOL_YEAR_MONTHS)[number]
export type WeekOfMonth = (typeof WEEKS_OF_MONTH)[number]

export interface RecommendedTiming {
  month: SchoolYearMonth
  week: WeekOfMonth
}

const isMonth = (value: unknown): value is SchoolYearMonth =>
  (SCHOOL_YEAR_MONTHS as readonly unknown[]).includes(value)

const isWeek = (value: unknown): value is WeekOfMonth =>
  (WEEKS_OF_MONTH as readonly unknown[]).includes(value)

/**
 * The lesson's month + week, or undefined when not (fully) set. Web reads the
 * raw lesson doc, so the stored values are checked, not trusted.
 */
export function pickRecommendedTiming(lesson: {
  recommendedTiming?: unknown
}): RecommendedTiming | undefined {
  const timing = lesson.recommendedTiming as { month?: unknown; week?: unknown } | null | undefined
  if (!isMonth(timing?.month) || !isWeek(timing?.week)) return undefined
  return { month: timing.month, week: timing.week }
}

/** Where a date falls in the plan; null in July and August, which it doesn't cover. */
export function recommendedTimingOf(date: Date): RecommendedTiming | null {
  const month = String(date.getMonth() + 1)
  if (!isMonth(month)) return null
  const week = String(Math.min(WEEKS_OF_MONTH.length, Math.ceil(date.getDate() / 7)))
  return isWeek(week) ? { month, week } : null
}
