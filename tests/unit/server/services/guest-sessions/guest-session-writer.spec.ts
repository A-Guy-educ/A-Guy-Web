import { describe, expect, it } from 'vitest'

import {
  buildEmailOutcomeUpdate,
  buildGoogleOutcomeUpdate,
  buildGuestSessionDoc,
} from '@/server/services/guest-sessions/guest-session-writer'

describe('buildGuestSessionDoc', () => {
  it('stores the device when one was recorded', () => {
    const device = { platform: 'android', inApp: 'facebook' } as const
    expect(buildGuestSessionDoc('s1', null, { device }).device).toEqual(device)
    expect(buildGuestSessionDoc('s1', null, { device: null })).not.toHaveProperty('device')
  })

  it('flags a returning browser only when told to', () => {
    expect(buildGuestSessionDoc('s1', null, { returningBrowser: true }).returningBrowser).toBe(true)
    expect(buildGuestSessionDoc('s1', null)).not.toHaveProperty('returningBrowser')
  })

  it('stores the split-test groups picked for the browser', () => {
    const experiments = { startButton: 'signin', pdfPreview: 'page1' } as const
    expect(buildGuestSessionDoc('s1', null, { experiments }).experiments).toEqual(experiments)
    expect(buildGuestSessionDoc('s1', null, { experiments: null })).not.toHaveProperty(
      'experiments',
    )
  })
})

describe('buildGoogleOutcomeUpdate', () => {
  it('stamps the outcome and its time under onboarding, last write wins', () => {
    const now = new Date('2026-11-25T08:00:00Z')
    expect(buildGoogleOutcomeUpdate('existing_login', now)).toEqual({
      $set: { 'onboarding.googleOutcome': 'existing_login', 'onboarding.googleOutcomeAt': now },
    })
  })
})

describe('buildEmailOutcomeUpdate', () => {
  it('stamps the email outcome beside the Google one, last write wins', () => {
    const now = new Date('2026-12-13T08:00:00Z')
    expect(buildEmailOutcomeUpdate('existing_login', now)).toEqual({
      $set: { 'onboarding.emailOutcome': 'existing_login', 'onboarding.emailOutcomeAt': now },
    })
    expect(buildEmailOutcomeUpdate('failed', now)).toEqual({
      $set: { 'onboarding.emailOutcome': 'failed', 'onboarding.emailOutcomeAt': now },
    })
  })
})
