/**
 * @fileType utility
 * @domain frontend
 * @pattern lesson-roadmap-filter
 * @ai-summary Whether a roadmap lesson passes the filter pill: all, started (active or completed), or this month's (planned for the current month in Admin's yearly plan).
 */

import { pickRecommendedTiming, type SchoolYearMonth } from '@/server/constants/recommended-timing'

import type { FilterMode, LessonRoadmapNode } from './lessonRoadmapTypes'

export function matchesLessonFilter(
  node: LessonRoadmapNode,
  mode: FilterMode,
  month: SchoolYearMonth | null,
): boolean {
  if (mode === 'started') return node.status === 'active' || node.status === 'completed'
  if (mode === 'thisMonth')
    return month !== null && pickRecommendedTiming(node.lesson)?.month === month
  return true
}
