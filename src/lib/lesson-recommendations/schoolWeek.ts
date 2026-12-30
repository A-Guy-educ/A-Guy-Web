/**
 * The school year as 40 weeks (September week 1 → June week 4), the scale the
 * yearly plan's month + week and today's date are compared on.
 *
 * @fileType utility
 * @domain lessons
 * @ai-summary Maps a plan slot or a date to a 1–40 school-year week
 */

import {
  type RecommendedTiming,
  SCHOOL_YEAR_MONTHS,
  WEEKS_OF_MONTH,
  recommendedTimingOf,
} from '@/server/constants/recommended-timing'

export const SCHOOL_YEAR_WEEKS = SCHOOL_YEAR_MONTHS.length * WEEKS_OF_MONTH.length

/** 1–40 for a plan slot. */
export function weekOfTiming(timing: RecommendedTiming): number {
  return SCHOOL_YEAR_MONTHS.indexOf(timing.month) * WEEKS_OF_MONTH.length + Number(timing.week)
}

/** The plan slot of a 1–40 week. */
export function timingOfWeek(week: number): RecommendedTiming {
  const index = Math.min(SCHOOL_YEAR_WEEKS, Math.max(1, Math.round(week))) - 1
  return {
    month: SCHOOL_YEAR_MONTHS[Math.floor(index / WEEKS_OF_MONTH.length)],
    week: WEEKS_OF_MONTH[index % WEEKS_OF_MONTH.length],
  }
}

/**
 * Where today falls. July sits right after June's last week and August right
 * before September's first, so the summer still lands on the nearest lessons.
 */
export function schoolWeekOf(date: Date): number {
  const timing = recommendedTimingOf(date)
  if (timing) return weekOfTiming(timing)
  return date.getMonth() === 6 ? SCHOOL_YEAR_WEEKS : 1
}

/**
 * Today's school week in Israel. The page works it out on the server and
 * passes it down, so the server render and the browser agree on one list.
 */
export function schoolWeekInIsrael(now: Date = new Date()): number {
  const [year, month, day] = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jerusalem',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .split('-')
    .map(Number)
  return schoolWeekOf(new Date(year, month - 1, day))
}
