/**
 * Client side of /join: enroll in the picked class, or, when signed out,
 * remember the class and the student's details and go through sign-in first
 * (Google, or an email code when that's on). A returning student ("כבר הייתי
 * כאן") signs in to `JOIN_RETURNING_PATH` instead, which the page resolves.
 *
 * The pending join survives the sign-in round-trip in sessionStorage (same
 * tab, same origin) rather than in the returnTo URL, so a shared link can't
 * enroll someone into a class they never chose, and the phone number never
 * lands in a URL.
 *
 * @fileType utility
 * @domain classroom
 */

import { isJoinProfile, type JoinProfile } from './join-profile'

const PENDING_JOIN_KEY = 'aguy:join:pending'

/** Query flag on the post-sign-in return URL that resumes the pending join. */
export const RESUME_PARAM = 'resume'

/** Where sign-in (Google or email code) returns to finish the pending join. */
export const JOIN_RESUME_PATH = `/join?${RESUME_PARAM}=1`

/**
 * Query flag for "כבר הייתי כאן": back from sign-in, the page sends a student
 * on a class roster to the class's course and keeps anyone else at the form.
 */
export const RETURNING_PARAM = 'returning'

/** Where the returning student's sign-in lands. */
export const JOIN_RETURNING_PATH = `/join?${RETURNING_PARAM}=1`

export const GOOGLE_SIGN_IN_HREF = `/api/oauth/google?returnTo=${encodeURIComponent(
  JOIN_RESUME_PATH,
)}`

/**
 * Onboarding for an account created on its way into the class: the `/start`
 * card with the class's course already set, so it only asks for the teacher
 * and the exam date, then opens the course.
 */
export function joinOnboardingHref(courseHref: string): string {
  // `courseHref` is the enroll API's `/courses/<slug>`, its slug already encoded.
  const slug = /^\/courses\/([^/?#]+)/.exec(courseHref)?.[1]
  if (!slug) return courseHref
  return `/start?course=${slug}&returnTo=${encodeURIComponent(courseHref)}`
}

export interface PendingJoin {
  classId: string
  profile: JoinProfile
}

export type EnrollOutcome =
  | { kind: 'enrolled'; courseHref: string }
  | { kind: 'signInRequired' }
  | { kind: 'classNotFound' }
  | { kind: 'failed' }

export async function requestEnroll({ classId, profile }: PendingJoin): Promise<EnrollOutcome> {
  const res = await fetch('/api/join/enroll', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ classId, profile }),
  })
  if (res.status === 401) return { kind: 'signInRequired' }
  if (res.status === 404) return { kind: 'classNotFound' }
  if (!res.ok) return { kind: 'failed' }

  const data = (await res.json()) as { courseHref?: unknown }
  return typeof data.courseHref === 'string' && data.courseHref.startsWith('/')
    ? { kind: 'enrolled', courseHref: data.courseHref }
    : { kind: 'failed' }
}

export function savePendingJoin(pending: PendingJoin): void {
  try {
    sessionStorage.setItem(PENDING_JOIN_KEY, JSON.stringify(pending))
  } catch {
    // Storage blocked: the student just fills the form again after sign-in.
  }
}

/**
 * The pending join, left in place when read. The first signed-in page load can
 * wipe and reload the page (shared-device storage check) — before or after the
 * enrollment answered — and a join still saved is simply resumed again on the
 * reload. Enrolling twice is harmless: the roster update is idempotent. Only a
 * failed join is cleared (`clearPendingJoin`); a finished one lapses with the tab.
 */
export function readPendingJoin(): PendingJoin | null {
  try {
    const raw = sessionStorage.getItem(PENDING_JOIN_KEY)
    const pending = raw ? (JSON.parse(raw) as Partial<PendingJoin>) : null
    return pending && typeof pending.classId === 'string' && isJoinProfile(pending.profile)
      ? { classId: pending.classId, profile: pending.profile }
      : null
  } catch {
    return null
  }
}

/** Forget a pending join that failed, so a reload doesn't run it again. */
export function clearPendingJoin(): void {
  try {
    sessionStorage.removeItem(PENDING_JOIN_KEY)
  } catch {
    // Storage blocked: there was nothing saved to forget.
  }
}
