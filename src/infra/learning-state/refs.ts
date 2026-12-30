/**
 * @fileType types
 * @domain progress
 * @ai-summary Shared identity of a learning-state document — (kind, key) per user — used by the server service, the API route, and the browser cache.
 */

/** Kinds the browser cache writes through `/api/learning-state`. */
export const LEARNING_STATE_KINDS = ['exercise', 'lesson-chat', 'exam-dates'] as const
export type LearningStateKind = (typeof LEARNING_STATE_KINDS)[number]

/** Kinds only the server writes, behind an endpoint that checks who may set them. */
export const SERVER_LEARNING_STATE_KINDS = ['learning-mode', 'teacher-feedback'] as const
/** Every kind in the store: the browser cache's and the server-only ones. */
export type StoredLearningStateKind =
  LearningStateKind | (typeof SERVER_LEARNING_STATE_KINDS)[number]

/**
 * `exercise` → exercise id, `review-<id>`, or `lesson-content-<lessonId>`;
 * `lesson-chat` → lesson id; `exam-dates` → course id.
 */
export type LearningStateRef = { kind: LearningStateKind; key: string }
/**
 * A ref the server reads or writes; `learning-mode` has one key per student,
 * `teacher-feedback` one per course (course id).
 */
export type StoredLearningStateRef = { kind: StoredLearningStateKind; key: string }
export type LearningStateValue = Record<string, unknown>

/** Stable map key for a ref. */
export const learningStateId = ({ kind, key }: StoredLearningStateRef): string => `${kind}:${key}`

/**
 * Exercise-state key for answers to question blocks inside the lesson's own
 * content. Namespaced so it can never collide with a real exercise id.
 */
export const lessonContentStorageId = (lessonId: string): string => `lesson-content-${lessonId}`

/**
 * Every state a lesson can hold: the chat walker, the lesson's own content
 * blocks, and each exercise plus its review attempt.
 */
export const lessonLearningStateRefs = (
  lessonId: string,
  exerciseIds: string[],
): LearningStateRef[] => [
  { kind: 'lesson-chat', key: lessonId },
  { kind: 'exercise', key: lessonContentStorageId(lessonId) },
  ...exerciseIds.flatMap((id): LearningStateRef[] => [
    { kind: 'exercise', key: id },
    { kind: 'exercise', key: `review-${id}` },
  ]),
]
