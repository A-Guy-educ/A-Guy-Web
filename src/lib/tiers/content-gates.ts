/**
 * Content gating helpers per TIERS.md "Content gating rules".
 *
 * Lesson-level gates count the **distinct lessons the user has opened**, per
 * lesson type, not the lesson's position in the course: a free user can open
 * lessons 3, 17 and 29 and hits the paywall on the 4th distinct one. The
 * opened lists come from `user-progresses` (server-side, see
 * `@/server/services/tier-lesson-access`) and are passed in as plain data so
 * these helpers stay pure and client-safe. Each gate short-circuits to permissive
 * when its switch is off: the learning exercise cap on the learning-locks switch,
 * the practice/exam gates on the practice-exam-locks switch (see `enforcement.ts`).
 *
 * Rules (reduced form after rank comparison):
 *   learning lesson:    always opens; the first 3 opened are fully open, the
 *                       rest are capped by the exercise gate. basic+ unlocks everything.
 *   learning exercise:  free unlocks the first 3 exercises in a learning lesson
 *                       outside the user's first 3 opened; basic+ unlocks everything.
 *   practice lesson:    free unlocks the first 3 opened; basic+ unlocks everything.
 *   exam:               free + basic unlock the first 3 opened; advanced+ unlocks everything.
 *
 * The exercise gate also caps guests in the try-first-exercise test (pass
 * `GUEST_VIEWER`): exercise 1 only. That cap is the test, not a tier rule, so
 * it holds with the learning-locks switch off and in any lesson.
 *
 * @fileType helper
 * @domain billing
 */

import { TIER_RANK } from './constants'
import { isTierLearningLocksEnabled, isTierPracticeExamLocksEnabled } from './enforcement'
import { getUserTierRank, type UserWithTier } from './user-tier'

const FREE_UNLOCK_COUNT = 3

/** Exercises a guest in the try-first-exercise test may open before signing in. */
export const GUEST_FREE_EXERCISE_COUNT = 1

/** A visitor who isn't signed in, trying a lesson before the sign-in card. */
export const GUEST_VIEWER = { guest: true } as const
type GuestViewer = typeof GUEST_VIEWER

type User = UserWithTier | null | undefined
/** The learning-exercise gate also takes the guest viewer. */
type ExerciseGateUser = User | GuestViewer

function isGuestViewer(user: ExerciseGateUser): user is GuestViewer {
  return Boolean(user && 'guest' in user && user.guest)
}

/** Lesson ids the user has opened, per lesson type, in first-opened order. */
export type OpenedLessonIds = {
  learning: string[]
  practice: string[]
  exam: string[]
}

export const EMPTY_OPENED_LESSONS: OpenedLessonIds = { learning: [], practice: [], exam: [] }

function isWithinOpenedAllowance(lessonId: string, opened: readonly string[]): boolean {
  return opened.includes(lessonId) || opened.length < FREE_UNLOCK_COUNT
}

export function canAccessLearningLesson(_user: User, _lessonId: string): boolean {
  // Learning lessons always open for free; the exercise gate handles the cap.
  // Kept as a function so callers can switch to a stricter rule later without
  // hunting every call site.
  return true
}

/**
 * 1-based position of a learning lesson in the user's opened order — the
 * `lessonOpenOrdinal` fed to `canAccessLearningExercise`. A lesson not opened
 * yet takes the next slot (it is recorded on this visit).
 */
export function getLearningLessonOpenOrdinal(
  lessonId: string,
  openedLearning: readonly string[],
): number {
  const idx = openedLearning.indexOf(lessonId)
  return idx >= 0 ? idx + 1 : openedLearning.length + 1
}

export function canAccessLearningExercise(
  user: ExerciseGateUser,
  lessonOpenOrdinal: number,
  exerciseSortOrder: number,
): boolean {
  if (isGuestViewer(user)) return exerciseSortOrder <= GUEST_FREE_EXERCISE_COUNT
  if (!isTierLearningLocksEnabled()) return true
  if (getUserTierRank(user) >= TIER_RANK.basic) return true
  if (lessonOpenOrdinal <= FREE_UNLOCK_COUNT) return true
  return exerciseSortOrder <= FREE_UNLOCK_COUNT
}

/**
 * Whether the exercise at `exerciseSortOrder` (1-based) sits behind the gate.
 * A `null` ordinal (practice/exam, gated upstream) disables the tier cap; the
 * guest cap still applies.
 */
export function isLearningExerciseLocked(
  user: ExerciseGateUser,
  lessonOpenOrdinal: number | null,
  exerciseSortOrder: number,
): boolean {
  if (lessonOpenOrdinal === null && !isGuestViewer(user)) return false
  return !canAccessLearningExercise(user, lessonOpenOrdinal ?? 1, exerciseSortOrder)
}

/**
 * Longest prefix of a learning lesson's exercises the user may open — the
 * list form of `isLearningExerciseLocked`, shared by the chat and scroll
 * views so both stop at the same exercise. Returns the input array itself
 * when nothing is cut.
 */
export function clampToLearningExerciseGate<T>(
  user: ExerciseGateUser,
  lessonOpenOrdinal: number | null,
  exercises: T[],
): T[] {
  const firstLocked = exercises.findIndex((_, i) =>
    isLearningExerciseLocked(user, lessonOpenOrdinal, i + 1),
  )
  return firstLocked === -1 ? exercises : exercises.slice(0, firstLocked)
}

export function canAccessPracticeLesson(
  user: User,
  lessonId: string,
  openedPractice: readonly string[],
): boolean {
  if (!isTierPracticeExamLocksEnabled()) return true
  if (getUserTierRank(user) >= TIER_RANK.basic) return true
  return isWithinOpenedAllowance(lessonId, openedPractice)
}

export function canAccessExam(
  user: User,
  lessonId: string,
  openedExams: readonly string[],
): boolean {
  if (!isTierPracticeExamLocksEnabled()) return true
  if (getUserTierRank(user) >= TIER_RANK.advanced) return true
  return isWithinOpenedAllowance(lessonId, openedExams)
}
