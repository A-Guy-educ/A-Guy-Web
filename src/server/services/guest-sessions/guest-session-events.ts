/**
 * Guest-session event writes
 *
 * @fileType service
 * @domain analytics
 * @pattern anonymous-tracking
 * @ai-summary Stamps client-reported milestones (JS confirmation, first real
 * input, onboarding funnel steps) onto an existing `guest-sessions` doc and
 * decides `suspectedBot` from them. Never upserts — an unknown sessionId is a
 * no-op, so a forged or stale cookie can't create rows.
 *
 * All timestamps use first-write-wins semantics via the aggregation `$min`
 * (which ignores missing fields), so repeat visits or double-clicks never
 * overwrite when a step first happened.
 */

import type { Document } from 'mongodb'

import type {
  GuestSessionEvent,
  OnboardingStep,
  OnboardingTrigger,
} from '@/infra/analytics/guest-session-event-contract'
import { logger } from '@/infra/utils/logger/logger'

import { guestSessionsCollection } from './guest-session-writer'

function firstWrite(field: string): Document {
  return { $min: [`$${field}`, '$$NOW'] }
}

/**
 * Steps that only note what the visitor saw or did on the page, so they stamp
 * their own time and nothing else — any trigger sent with them is not stored.
 * Seeing the PDF preview or its card, or touching page 1, is not starting a
 * sign-up: it must not open the onboarding cohort (`startedAt`) or claim
 * `trigger`, which the start-button test reads as "pressed".
 */
const PASSIVE_STEPS: ReadonlySet<OnboardingStep> = new Set<OnboardingStep>([
  'pdfPreviewSeen',
  'pdfPreviewCardSeen',
  'pdfPreviewTapped',
])

/**
 * Pipeline-style update for one onboarding step. Every step but a passive one
 * also stamps `startedAt` — reaching any step implies the flow started, and
 * `$min` keeps the earlier value when `started` was already recorded. The
 * trigger is kept from the first call that supplied one.
 */
export function buildOnboardingStepUpdate(
  step: OnboardingStep,
  trigger: OnboardingTrigger | null,
): Document[] {
  const stepAt: Document = { [`onboarding.${step}At`]: firstWrite(`onboarding.${step}At`) }
  if (PASSIVE_STEPS.has(step)) return [{ $set: stepAt }]

  const set: Document = {
    'onboarding.startedAt': firstWrite('onboarding.startedAt'),
    ...stepAt,
  }
  if (trigger) {
    set['onboarding.trigger'] = { $ifNull: ['$onboarding.trigger', { $literal: { ...trigger } }] }
  }
  return [{ $set: set }]
}

export async function recordOnboardingStep(
  sessionId: string,
  step: OnboardingStep,
  trigger: OnboardingTrigger | null,
): Promise<boolean> {
  try {
    const col = await guestSessionsCollection()
    const result = await col.updateOne({ sessionId }, buildOnboardingStepUpdate(step, trigger))
    return result.matchedCount > 0
  } catch (err) {
    logger.warn({ err, sessionId, step }, 'guest-sessions: onboarding step write failed')
    return false
  }
}

/** Phones count as human on the JS beacon alone; a quick look needs no input there. */
const PHONE_PLATFORMS = ['ios', 'android']

/**
 * Off a phone, a headless browser that runs JS passes the beacon too (one
 * crawled ~430 lesson pages on 2026-11-26/27 with a desktop UA), so the
 * session stays a suspected bot until a real input arrives.
 */
const NEEDS_INTERACTION: Document = {
  $and: [
    { $not: [{ $in: ['$device.platform', PHONE_PLATFORMS] }] },
    { $eq: [{ $type: '$interactedAt' }, 'missing'] },
  ],
}

/** A session already judged human stays human — later tabs never flip it back. */
const keepHumanOr = (value: Document | boolean): Document => ({
  $cond: [{ $eq: ['$suspectedBot', false] }, false, value],
})

/**
 * JS beacon update. `automated` is undefined for clients built before the
 * automation/interaction signals, which keep the old rule (JS = human).
 */
export function buildJsConfirmUpdate(automated: boolean | undefined): Document[] {
  const set: Document = { jsConfirmedAt: firstWrite('jsConfirmedAt') }
  if (automated === undefined) set.suspectedBot = false
  else if (automated) {
    set.automated = true
    set.suspectedBot = keepHumanOr(true)
  } else set.suspectedBot = keepHumanOr(NEEDS_INTERACTION)
  return [{ $set: set }]
}

/** First real input: clears the bot flag once JS ran and the browser isn't automated. */
export function buildInteractionUpdate(): Document[] {
  const confirmedHuman = {
    $and: [{ $ne: [{ $type: '$jsConfirmedAt' }, 'missing'] }, { $ne: ['$automated', true] }],
  }
  return [
    {
      $set: {
        interactedAt: firstWrite('interactedAt'),
        suspectedBot: { $cond: [confirmedHuman, false, '$suspectedBot'] },
      },
    },
  ]
}

async function updateSession(
  sessionId: string,
  update: Document[],
  what: string,
): Promise<boolean> {
  try {
    const col = await guestSessionsCollection()
    const result = await col.updateOne({ sessionId }, update)
    return result.matchedCount > 0
  } catch (err) {
    logger.warn({ err, sessionId }, `guest-sessions: ${what} write failed`)
    return false
  }
}

/**
 * Entry point for the beacon route. Returns whether a session doc matched so
 * the client can retry later if the beacon beat the insert.
 */
export function recordGuestSessionEvent(
  sessionId: string,
  event: GuestSessionEvent,
): Promise<boolean> {
  if (event.event === 'js_confirmed') {
    return updateSession(sessionId, buildJsConfirmUpdate(event.automated), 'js confirmation')
  }
  if (event.event === 'interacted') {
    return updateSession(sessionId, buildInteractionUpdate(), 'interaction')
  }
  return recordOnboardingStep(sessionId, event.step, event.trigger ?? null)
}
