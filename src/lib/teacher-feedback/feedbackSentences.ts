/**
 * The teacher's short line about the student's last lesson on the course page
 * (spec: "אפיון משוב ומוטיבציה"): the kind of line the lesson calls for, and
 * which sentence of that kind to show. No AI — fixed rules and a fixed pool.
 *
 * The pool is the `coursePage.hub.feedback.sentences` copy in `src/i18n/*.json`;
 * each kind rotates through its ids in order. A refresh of the same attempt
 * keeps its sentence; only a new attempt moves the rotation on.
 *
 * @fileType utility
 * @domain lessons
 * @ai-summary Pure feedback rules: kind from completion + score (85 / 60 thresholds), per-kind sentence rotation with no consecutive repeat, and the stored-state parser
 */

export const FEEDBACK_KINDS = ['high', 'mid', 'low', 'continue', 'neutral'] as const
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number]

/** Sentence ids per kind, in rotation order. */
export const FEEDBACK_SENTENCES: Record<FeedbackKind, readonly string[]> = {
  high: ['high1', 'high2', 'high3', 'high4', 'high5'],
  mid: ['mid1', 'mid2', 'mid3'],
  low: ['low1', 'low2', 'low3', 'low4'],
  continue: ['continue1', 'continue2'],
  neutral: ['neutral1', 'neutral2'],
}

/** Lowest score for each band; a starting point to calibrate, per the spec. */
export const FEEDBACK_THRESHOLDS = { high: 85, mid: 60 } as const

/**
 * Checked in the spec's order, so an unfinished lesson is never read as a
 * failure: unfinished → continue; then by score; no score → neutral.
 */
export function feedbackKind(lesson: { completed: boolean; score: number | null }): FeedbackKind {
  if (!lesson.completed) return 'continue'
  if (lesson.score === null) return 'neutral'
  if (lesson.score >= FEEDBACK_THRESHOLDS.high) return 'high'
  if (lesson.score >= FEEDBACK_THRESHOLDS.mid) return 'mid'
  return 'low'
}

/** The line the course page shows: which sentence, and about which lesson. */
export interface TeacherFeedback {
  kind: FeedbackKind
  /** Id of the sentence: `coursePage.hub.feedback.sentences.<id>`. */
  sentence: string
  lessonId: string
}

/** The link under the line: continue an unfinished lesson, retry a weak one. */
export function feedbackLink(kind: FeedbackKind): 'continue' | 'retry' | null {
  if (kind === 'continue') return 'continue'
  return kind === 'low' ? 'retry' : null
}

/** What is stored per student and course, so a refresh shows the same line. */
export interface StoredFeedback {
  /** The attempt the sentence was picked for (see `feedbackAttempt`). */
  attempt: string
  sentence: string
  /** Index in FEEDBACK_SENTENCES of the sentence each kind showed last. */
  cursors: Partial<Record<FeedbackKind, number>>
}

/** One attempt: a lesson in one state. A new lesson or a changed kind is a new attempt. */
export const feedbackAttempt = (lessonId: string, kind: FeedbackKind): string =>
  `${lessonId}:${kind}`

/**
 * The sentence for `attempt`: the stored one while the attempt is unchanged,
 * else the next of its kind — skipping the one shown last when there is
 * another, so the same line never shows twice in a row.
 */
export function pickFeedbackSentence(
  kind: FeedbackKind,
  attempt: string,
  stored: StoredFeedback | null,
): StoredFeedback {
  const pool = FEEDBACK_SENTENCES[kind]
  if (stored?.attempt === attempt && pool.includes(stored.sentence)) return stored

  let index = ((stored?.cursors[kind] ?? -1) + 1) % pool.length
  if (pool[index] === stored?.sentence && pool.length > 1) index = (index + 1) % pool.length
  return {
    attempt,
    sentence: pool[index],
    cursors: { ...stored?.cursors, [kind]: index },
  }
}

const isKind = (value: string): value is FeedbackKind =>
  (FEEDBACK_KINDS as readonly string[]).includes(value)

/** The stored value, checked; null when missing or malformed. */
export function parseStoredFeedback(value: unknown): StoredFeedback | null {
  if (!value || typeof value !== 'object') return null
  const { attempt, sentence, cursors } = value as Record<string, unknown>
  if (typeof attempt !== 'string' || typeof sentence !== 'string') return null
  const entries =
    cursors && typeof cursors === 'object' ? Object.entries(cursors as Record<string, unknown>) : []
  return {
    attempt,
    sentence,
    cursors: Object.fromEntries(
      entries.filter(([kind, index]) => isKind(kind) && Number.isInteger(index)),
    ) as StoredFeedback['cursors'],
  }
}
