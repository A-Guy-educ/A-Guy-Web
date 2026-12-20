import { describe, expect, it } from 'vitest'

import {
  buildInteractionUpdate,
  buildJsConfirmUpdate,
  buildOnboardingStepUpdate,
} from '@/server/services/guest-sessions/guest-session-events'

describe('buildOnboardingStepUpdate', () => {
  it('stamps the step and startedAt with first-write-wins $min', () => {
    expect(buildOnboardingStepUpdate('gradeSelected', null)).toEqual([
      {
        $set: {
          'onboarding.startedAt': { $min: ['$onboarding.startedAt', '$$NOW'] },
          'onboarding.gradeSelectedAt': { $min: ['$onboarding.gradeSelectedAt', '$$NOW'] },
        },
      },
    ])
  })

  it('stamps the try-first-exercise answered step like any other, first write wins', () => {
    expect(buildOnboardingStepUpdate('guestExerciseAnswered', null)).toEqual([
      {
        $set: {
          'onboarding.startedAt': { $min: ['$onboarding.startedAt', '$$NOW'] },
          'onboarding.guestExerciseAnsweredAt': {
            $min: ['$onboarding.guestExerciseAnsweredAt', '$$NOW'],
          },
        },
      },
    ])
  })

  it('stamps only its own time when the PDF preview is seen — no startedAt, no trigger', () => {
    // Seeing the preview isn't starting a sign-up; the start-button test reads
    // the trigger as "pressed".
    expect(buildOnboardingStepUpdate('pdfPreviewSeen', { type: 'lesson', id: 'l1' })).toEqual([
      {
        $set: {
          'onboarding.pdfPreviewSeenAt': { $min: ['$onboarding.pdfPreviewSeenAt', '$$NOW'] },
        },
      },
    ])
  })

  it.each(['pdfPreviewCardSeen', 'pdfPreviewTapped'] as const)(
    'stamps only its own time for the passive step %s: no startedAt, no trigger',
    (step) => {
      expect(buildOnboardingStepUpdate(step, { type: 'lesson', id: 'l1' })).toEqual([
        { $set: { [`onboarding.${step}At`]: { $min: [`$onboarding.${step}At`, '$$NOW'] } } },
      ])
    },
  )

  it('records a sign-up click in the preview card like any other step', () => {
    const [stage] = buildOnboardingStepUpdate('pdfPreviewSignupClicked', {
      type: 'lesson',
      id: 'l1',
    })
    expect(stage?.$set).toEqual({
      'onboarding.startedAt': { $min: ['$onboarding.startedAt', '$$NOW'] },
      'onboarding.pdfPreviewSignupClickedAt': {
        $min: ['$onboarding.pdfPreviewSignupClickedAt', '$$NOW'],
      },
      'onboarding.trigger': {
        $ifNull: ['$onboarding.trigger', { $literal: { type: 'lesson', id: 'l1' } }],
      },
    })
  })

  it('keeps the first trigger and stores the new one as a literal', () => {
    const [stage] = buildOnboardingStepUpdate('signupPromptShown', { type: 'lesson', id: 'l1' })
    expect((stage?.$set as Record<string, unknown>)['onboarding.trigger']).toEqual({
      $ifNull: ['$onboarding.trigger', { $literal: { type: 'lesson', id: 'l1' } }],
    })
  })

  it('stores the /login trigger without an id', () => {
    const [stage] = buildOnboardingStepUpdate('signupPromptShown', { type: 'login' })
    expect((stage?.$set as Record<string, unknown>)['onboarding.trigger']).toEqual({
      $ifNull: ['$onboarding.trigger', { $literal: { type: 'login' } }],
    })
  })

  it('only touches onboarding.* fields (never claimedByUser or landing data)', () => {
    const [stage] = buildOnboardingStepUpdate('googleClicked', { type: 'course', id: 'c1' })
    for (const key of Object.keys(stage?.$set as object)) {
      expect(key.startsWith('onboarding.')).toBe(true)
    }
  })
})

// Semantics of these pipelines (every order of beacons, phones vs computers,
// already-human sessions) were run against Atlas via $documents on 2026-11-29;
// these pin the shape so a refactor can't silently change the rule.
describe('buildJsConfirmUpdate', () => {
  const setOf = (automated: boolean | undefined) =>
    buildJsConfirmUpdate(automated)[0]?.$set as Record<string, unknown>

  it('keeps the old rule (JS ran = human) for clients that send no signals', () => {
    expect(setOf(undefined)).toEqual({
      jsConfirmedAt: { $min: ['$jsConfirmedAt', '$$NOW'] },
      suspectedBot: false,
    })
  })

  it('marks an automated browser and never clears its bot flag', () => {
    const set = setOf(true)
    expect(set.automated).toBe(true)
    expect(set.suspectedBot).toEqual({ $cond: [{ $eq: ['$suspectedBot', false] }, false, true] })
  })

  it('off a phone, keeps the bot flag until a real input has been recorded', () => {
    const set = setOf(false)
    expect(set).not.toHaveProperty('automated')
    expect(set.suspectedBot).toEqual({
      $cond: [
        { $eq: ['$suspectedBot', false] },
        false,
        {
          $and: [
            { $not: [{ $in: ['$device.platform', ['ios', 'android']] }] },
            { $eq: [{ $type: '$interactedAt' }, 'missing'] },
          ],
        },
      ],
    })
  })
})

describe('buildInteractionUpdate', () => {
  it('stamps the first input and clears the flag only once JS ran on a non-automated browser', () => {
    expect(buildInteractionUpdate()).toEqual([
      {
        $set: {
          interactedAt: { $min: ['$interactedAt', '$$NOW'] },
          suspectedBot: {
            $cond: [
              {
                $and: [
                  { $ne: [{ $type: '$jsConfirmedAt' }, 'missing'] },
                  { $ne: ['$automated', true] },
                ],
              },
              false,
              '$suspectedBot',
            ],
          },
        },
      },
    ])
  })
})
