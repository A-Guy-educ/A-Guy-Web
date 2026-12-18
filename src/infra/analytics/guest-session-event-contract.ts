/**
 * Wire contract for `POST /api/guest-session/event` — client beacons that
 * stamp milestones onto the visitor's guest-session doc.
 *
 * The body never carries a session id: the route reads the httpOnly
 * `guest_session_id` cookie, so a client can only ever touch its own row.
 *
 * CRITICAL: No PII — step names and content ids only.
 */

import { z } from 'zod'

/** Steps the client beacon may report. */
export const ONBOARDING_STEPS = [
  'started',
  'personaSelected',
  'gradeSelected',
  'signupPromptShown',
  'googleClicked',
  /** Try-first-exercise test: the guest checked an answer before signing in. */
  'guestExerciseAnswered',
  /** Opened the email-code sign-in (lesson link or the /login button). */
  'emailChosen',
  /** PDF-preview test: page 1 of the lesson PDF was on screen (once per page load). */
  'pdfPreviewSeen',
  /** PDF-preview test: Google or email was clicked in the card under page 1. */
  'pdfPreviewSignupClicked',
  /** PDF-preview test: the sign-up card under page 1 was on screen (once per page load). */
  'pdfPreviewCardSeen',
  /**
   * PDF-preview test: first try to use page 1 itself — a tap/click, a right-click
   * or Android long-press, or an iPhone long-press (once per page load).
   */
  'pdfPreviewTapped',
] as const

/**
 * Steps only the server records, so a client can't claim them: the beacon
 * schema below rejects them.
 */
export const SERVER_ONBOARDING_STEPS = [
  /** An email-login code was actually sent (written by the request-code action). */
  'emailCodeSent',
] as const

export type ClientOnboardingStep = (typeof ONBOARDING_STEPS)[number]
export type OnboardingStep = ClientOnboardingStep | (typeof SERVER_ONBOARDING_STEPS)[number]

/** What put the sign-in in front of the visitor: a piece of content, or the /login page. */
const OnboardingTriggerSchema = z.union([
  z.object({
    type: z.enum(['lesson', 'course']),
    id: z.string().min(1).max(64),
  }),
  z.object({ type: z.literal('login') }),
])

export type OnboardingTrigger = z.infer<typeof OnboardingTriggerSchema>

export const GuestSessionEventSchema = z.discriminatedUnion('event', [
  z.object({
    event: z.literal('js_confirmed'),
    /** `navigator.webdriver` — sent by current clients; absent from older bundles. */
    automated: z.boolean().optional(),
  }),
  /** First real pointer, touch, wheel or key input on the page. */
  z.object({ event: z.literal('interacted') }),
  z.object({
    event: z.literal('onboarding'),
    step: z.enum(ONBOARDING_STEPS),
    trigger: OnboardingTriggerSchema.optional(),
  }),
])

export type GuestSessionEvent = z.infer<typeof GuestSessionEventSchema>
