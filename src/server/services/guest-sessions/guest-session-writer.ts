/**
 * Guest-session writes
 *
 * @fileType service
 * @domain analytics
 * @pattern anonymous-tracking
 * @ai-summary Insert/claim helpers for the `guest-sessions` collection. Writes
 * a doc when middleware detects a first anonymous visit and stamps the
 * claiming user id when that visitor later signs up.
 */

import { createHash, randomBytes } from 'crypto'

import { ObjectId, type Collection, type Document } from 'mongodb'

import type { GuestDevice } from '@/infra/analytics/guest-device'
import type { GuestExperiments } from '@/infra/analytics/guest-experiments'
import type { GuestLanding } from '@/infra/analytics/guest-landing'
import { getContentDb } from '@/infra/db/content-db'
import { logger } from '@/infra/utils/logger/logger'

const COLLECTION = 'guest-sessions'
const DUPLICATE_KEY_ERROR = 11000

/**
 * Admin's Payload collection ships a strict schema validator on
 * `guest-sessions` (tokenHash/tokenVersion/lastActiveAt/expiresAt/
 * hardExpiresAt/status/messageCount all required). Our funnel-tracking write
 * has to satisfy that validator or Mongo rejects the doc — which was the
 * silent failure that kept the dashboard tile stuck at 3.
 *
 * We fill the Admin-required fields with sensible defaults: tokenHash from a
 * per-row random salt (unique per doc), a 30-day expiry matching the guest
 * cookie, status=active, messageCount=0. Our own sessionId is added on top.
 */
const GUEST_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000

/**
 * `suspectedBot` starts true and flips to false once the client shows a human
 * (guest-session-events.ts: JS ran, not automated, and off a phone a real
 * input). Sessions that never get there keep the flag — reported as
 * "unconfirmed", not as certain bots.
 */
export interface GuestSessionOptions {
  /** UA-derived platform and in-app browser of the first page load. */
  device?: GuestDevice | null
  /** Browser had an account before (known-student cookie): a returning student. */
  returningBrowser?: boolean
  /** Split-test groups picked for this browser (see guest-experiments.ts). */
  experiments?: GuestExperiments | null
}

export function buildGuestSessionDoc(
  sessionId: string,
  landing: GuestLanding | null,
  options: GuestSessionOptions = {},
): Document {
  const now = new Date()
  const expiresAt = new Date(now.getTime() + GUEST_SESSION_TTL_MS)
  // tokenHash is a UNIQUE index in Admin's collection, so it has to differ
  // per row. Hash a random salt + the sessionId so we never collide even
  // across concurrent inserts.
  const tokenHash = createHash('sha256').update(sessionId).update(randomBytes(16)).digest('hex')
  return {
    sessionId,
    tokenHash,
    tokenVersion: 1,
    createdAt: now,
    lastActiveAt: now,
    expiresAt,
    hardExpiresAt: expiresAt,
    status: 'active',
    messageCount: 0,
    updatedAt: now,
    suspectedBot: true,
    ...(landing ?? {}),
    ...(options.device ? { device: options.device } : {}),
    ...(options.returningBrowser ? { returningBrowser: true } : {}),
    ...(options.experiments ? { experiments: options.experiments } : {}),
  }
}

let indexEnsured: Promise<void> | null = null

export async function guestSessionsCollection(): Promise<Collection<Document>> {
  return (await getContentDb()).collection<Document>(COLLECTION)
}

/**
 * Ensure a unique index on `sessionId` so a middleware/layout race between
 * two concurrent first-hit requests never creates two rows for the same
 * cookie. Idempotent; cached per process.
 */
async function ensureSessionIdIndex(): Promise<void> {
  if (indexEnsured) return indexEnsured
  indexEnsured = (async () => {
    const col = await guestSessionsCollection()
    await col.createIndex(
      { sessionId: 1 },
      {
        name: 'guest_sessions_session_id',
        unique: true,
        partialFilterExpression: { sessionId: { $exists: true } },
      },
    )
  })().catch((err) => {
    indexEnsured = null
    logger.warn({ err }, 'guest-sessions: failed to ensure sessionId index — will retry')
  })
  return indexEnsured
}

/**
 * Record a fresh anonymous visit. Silently no-ops when a doc for this
 * sessionId already exists (concurrent first-hit races) so callers can treat
 * this as fire-and-forget.
 *
 * `claimedByUser` is deliberately omitted — the dashboard aggregation counts
 * conversions with `$exists: true`, so the field must only appear on rows
 * that were actually claimed.
 */
export async function recordGuestSession(
  sessionId: string,
  landing: GuestLanding | null,
  options: GuestSessionOptions = {},
): Promise<void> {
  try {
    await ensureSessionIdIndex()
    const col = await guestSessionsCollection()
    await col.insertOne(buildGuestSessionDoc(sessionId, landing, options))
  } catch (err) {
    if ((err as { code?: number })?.code === DUPLICATE_KEY_ERROR) return
    logger.warn({ err, sessionId }, 'guest-sessions: insert failed')
  }
}

/**
 * Stamp a guest-session as claimed by a newly-created user. Called from the
 * OAuth callback for genuinely new signups; safe when the doc doesn't exist
 * (e.g. cookie survived a DB reset).
 */
export async function claimGuestSession(sessionId: string, userId: string): Promise<void> {
  try {
    const col = await guestSessionsCollection()
    await col.updateOne(
      { sessionId },
      {
        $set: {
          claimedByUser: new ObjectId(userId),
          claimedAt: new Date(),
        },
      },
    )
  } catch (err) {
    logger.warn({ err, sessionId, userId }, 'guest-sessions: claim failed')
  }
}

/**
 * How a Google sign-in started from this guest session ended, when it did
 * not create an account (new accounts are recorded as `claimedByUser`):
 * - `existing_login` an existing student logged back in — not a new visitor,
 *                    so the dashboard drops the session from the funnel;
 * - `cancelled`      the student backed out on Google's screen;
 * - `failed`         the callback couldn't finish (bad state, token error…).
 */
export const GOOGLE_OUTCOMES = ['existing_login', 'cancelled', 'failed'] as const
export type GoogleOutcome = (typeof GOOGLE_OUTCOMES)[number]

/** Last write wins: a cancel followed by a successful retry ends as the retry. */
export function buildGoogleOutcomeUpdate(outcome: GoogleOutcome, now: Date): Document {
  return { $set: { 'onboarding.googleOutcome': outcome, 'onboarding.googleOutcomeAt': now } }
}

export async function recordGoogleOutcome(
  sessionId: string,
  outcome: GoogleOutcome,
): Promise<void> {
  try {
    const col = await guestSessionsCollection()
    await col.updateOne({ sessionId }, buildGoogleOutcomeUpdate(outcome, new Date()))
  } catch (err) {
    logger.warn({ err, sessionId, outcome }, 'guest-sessions: google outcome write failed')
  }
}

/**
 * How an email-code sign-in from this guest session ended, when it did not
 * create an account (new accounts are recorded as `claimedByUser`):
 * - `existing_login` the code matched an existing account — an existing
 *                    student, dropped from the funnel like a Google one;
 * - `failed`         the code couldn't be sent, or its guesses ran out.
 */
export const EMAIL_OUTCOMES = ['existing_login', 'failed'] as const
export type EmailOutcome = (typeof EMAIL_OUTCOMES)[number]

/** Last write wins: a failed send followed by a successful login ends as the login. */
export function buildEmailOutcomeUpdate(outcome: EmailOutcome, now: Date): Document {
  return { $set: { 'onboarding.emailOutcome': outcome, 'onboarding.emailOutcomeAt': now } }
}

export async function recordEmailOutcome(sessionId: string, outcome: EmailOutcome): Promise<void> {
  try {
    const col = await guestSessionsCollection()
    await col.updateOne({ sessionId }, buildEmailOutcomeUpdate(outcome, new Date()))
  } catch (err) {
    logger.warn({ err, sessionId, outcome }, 'guest-sessions: email outcome write failed')
  }
}
