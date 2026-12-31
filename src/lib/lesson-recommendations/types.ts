/**
 * The lesson recommendation engine's inputs and outputs (spec: "אפיון מנגנון
 * המלצות", no AI). Everything is plain data so the same call on the same data
 * always returns the same list, on the server or in the browser.
 *
 * @fileType types
 * @domain lessons
 * @ai-summary Types and tunable parameters for the rule-based lesson recommender (candidates, reasons, 4+4 picks, views, search)
 */

import type { LessonType } from '@/server/constants/lesson-types'

/** Why a lesson was suggested; every suggestion carries at least one. */
export type RecommendationReason =
  'date' | 'parentTopic' | 'activity' | 'continue' | 'practice' | 'exam' | 'request'

/** A lesson as the engine sees it: the spec's logical fields, mapped from the stored lesson. */
export interface RecLesson {
  id: string
  type: LessonType
  /** e.g. `algebra` / `geometry`; null until the lesson is mapped. */
  parentTopic: string | null
  /** Shared by a learning lesson and its practice, e.g. `PARALLELOGRAM`. */
  subtopic: string | null
  relatedSubtopics: readonly string[]
  /** The chapter id: the spec's topic_id. */
  topic: string
  /** 1 (September, week 1) to 40 (June, week 4); null for a lesson with no plan slot. */
  week: number | null
  /** Position in the course order: the pedagogical order. */
  order: number
  /** Has a chapter and isn't "coming soon". */
  openable: boolean
}

export interface RecProgress {
  /** 0–100. */
  percent: number
  /** ISO time the student last opened the lesson. */
  lastOpenedAt?: string
}

export interface RecExam {
  daysUntil: number
  /** Chapter ids and / or subtopics the exam covers; empty when unknown. */
  topics: readonly string[]
}

export interface RecParams {
  /** Lessons before the current date, per parent topic. */
  windowBefore: number
  /** Lessons after the current date, per parent topic. */
  windowAfter: number
  top: number
  more: number
  /** How many lessons "show more" adds. */
  page: number
  /** An exam this close (days) moves into the top picks. */
  examUrgentDays: number
}

/** The spec's starting values (section 8); all are meant to be calibrated. */
export const DEFAULT_REC_PARAMS: RecParams = {
  windowBefore: 2,
  windowAfter: 3,
  top: 4,
  more: 4,
  page: 8,
  examUrgentDays: 7,
}

/** Parallel tracks for a course that doesn't name its own. */
export const DEFAULT_PARALLEL_TOPICS: readonly string[] = ['algebra', 'geometry']

export interface RecInput {
  lessons: readonly RecLesson[]
  progress: Readonly<Record<string, RecProgress>>
  /** Today's place in the school year (see schoolWeekOf). */
  week: number
  /** Parent topics that move forward side by side in this course. */
  parallelTopics: readonly string[]
  exam: RecExam | null
  params?: Partial<RecParams>
}

export interface Recommendation {
  id: string
  reasons: RecommendationReason[]
}

export interface RecommendationList {
  /** The four leading picks. */
  top: Recommendation[]
  /** The four further options. */
  more: Recommendation[]
  /** Everything else worth suggesting, in order, for "show more". */
  rest: Recommendation[]
}
