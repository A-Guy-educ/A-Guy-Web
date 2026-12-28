/**
 * @fileType types
 * @domain frontend
 * @pattern lesson-roadmap
 * @ai-summary Local type surface for the chapter-accordion roadmap: per-lesson status (completed/active/available/locked/soon), the flattened node shape carried through the render tree, the per-chapter grouping, and the filter modes exposed via CourseLessonsFilterBar.
 */

import type { Chapter, Lesson } from '@/infra/types/content'
import type { LessonType } from '@/server/constants/lesson-types'

export type LessonRoadmapStatus = 'completed' | 'active' | 'available' | 'locked' | 'soon'

export interface LessonRoadmapNode {
  lesson: Lesson
  chapterSlug: string
  displayIndex: number
  progressPercent: number
  status: LessonRoadmapStatus
  isFeatured: boolean
  /**
   * True when `status === 'locked'` was set by the tier gate (practice/exam
   * past #3 for sub-rank users), not by the per-course paid-access gate.
   * Drives the lock-row CTA: tier → `/subscriptions`, paid → `purchaseHref`.
   */
  isTierLocked: boolean
}

// Search-only projection: covers all lesson types simultaneously (Learn /
// Practice / Exam), numbered independently per type so `displayIndex` matches
// what the user sees in each tab.
export interface LessonSearchNode {
  lesson: Lesson
  chapterSlug: string
  /** Sent to the AI suggester as context next to the lesson title. */
  chapterTitle?: string
  displayIndex: number
  lessonType: LessonType
}

export interface ChapterRoadmapGroup {
  chapter: Chapter
  chapterIndex: number
  lessons: LessonRoadmapNode[]
  completedCount: number
  totalCount: number
  hasFeatured: boolean
}

/** 'thisMonth': lessons Admin's yearly plan places in the current month. */
export type FilterMode = 'all' | 'started' | 'thisMonth'
