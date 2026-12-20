/**
 * Guest lesson pages in Mixpanel: test groups as super properties and the
 * PDF-preview events.
 * - register() goes through the tracker to the Mixpanel adapter, and super
 *   properties registered before the adapters are ready are applied before the
 *   queued events go out (so those events carry them too);
 * - the adapter registers them for this page load only (not persisted);
 * - a test the guest isn't in is left out, never sent as null.
 *
 * @vitest-environment jsdom
 */

import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/infra/analytics/config', () => ({
  analyticsConfig: {
    enabled: true,
    debugMode: false,
    ga4: { enabled: false, measurementId: '' },
    mixpanel: { enabled: true, token: 'mp-test' },
  },
  validateConfig: vi.fn(),
}))

const adapterCalls = vi.hoisted(() => [] as Array<[string, unknown]>)
vi.mock('@/infra/analytics/adapters/mixpanel/adapter', () => ({
  sendToMixpanel: (payload: { event: string; properties: unknown }) =>
    adapterCalls.push(['track', payload.event]),
  registerSuperProperties: (properties: unknown) => adapterCalls.push(['register', properties]),
  identifyUser: vi.fn(),
  aliasUser: vi.fn(),
  resetUser: vi.fn(),
}))

import { PRODUCT_EVENTS } from '@/infra/analytics/contracts/events'
import { getEventDestinations } from '@/infra/analytics/contracts/destinations'
import { eventSchemas } from '@/infra/analytics/contracts/schemas'
import { analytics } from '@/infra/analytics/core/tracker'
import { guestGroupProperties } from '@/infra/analytics/guest-group-properties'
import { SYSTEM_EVENTS } from '@/infra/system-events'
import { eventSchemas as systemEventSchemas } from '@/infra/system-events/schemas'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('tracker register()', () => {
  it('applies super properties registered before init ahead of the queued events', async () => {
    analytics.register({ pdf_preview_group: 'page1' })
    analytics.track(PRODUCT_EVENTS.GUEST_LESSON_VIEWED, {
      lesson_id: 'lesson-1',
      pdf_preview_group: 'page1',
      has_pdf_preview: true,
    })
    await vi.waitFor(() => expect(adapterCalls).toHaveLength(2))
    expect(adapterCalls).toEqual([
      ['register', { pdf_preview_group: 'page1' }],
      ['track', 'guest_lesson_viewed'],
    ])

    analytics.register({ start_button_group: 'popup' })
    expect(adapterCalls.at(-1)).toEqual(['register', { start_button_group: 'popup' }])
  })
})

describe('Mixpanel adapter registerSuperProperties()', () => {
  it('registers them for this page load only', async () => {
    const register = vi.fn()
    vi.stubGlobal('mixpanel', { register })
    const { registerSuperProperties } = await vi.importActual<
      typeof import('@/infra/analytics/adapters/mixpanel/adapter')
    >('@/infra/analytics/adapters/mixpanel/adapter')

    registerSuperProperties({ pdf_preview_group: 'none' })
    expect(register).toHaveBeenCalledWith({ pdf_preview_group: 'none' }, { persistent: false })
  })

  it('does nothing before the SDK is on the page', async () => {
    vi.stubGlobal('mixpanel', undefined)
    const { registerSuperProperties } = await vi.importActual<
      typeof import('@/infra/analytics/adapters/mixpanel/adapter')
    >('@/infra/analytics/adapters/mixpanel/adapter')
    expect(() => registerSuperProperties({ pdf_preview_group: 'none' })).not.toThrow()
  })
})

describe('guest lesson + PDF-preview events', () => {
  it.each([
    PRODUCT_EVENTS.GUEST_LESSON_VIEWED,
    PRODUCT_EVENTS.PDF_PREVIEW_SEEN,
    PRODUCT_EVENTS.PDF_PREVIEW_CARD_SEEN,
    PRODUCT_EVENTS.PDF_PREVIEW_TAPPED,
    PRODUCT_EVENTS.PDF_PREVIEW_SIGNUP_CLICKED,
  ])('%s goes to Mixpanel only', (event) => {
    expect(getEventDestinations(event)).toEqual(['mixpanel'])
  })

  it('guest_lesson_viewed takes groups as known names, or not at all — never null', () => {
    const schema = eventSchemas[PRODUCT_EVENTS.GUEST_LESSON_VIEWED]
    const base = { lesson_id: 'lesson-1', has_pdf_preview: false }
    expect(schema.safeParse(base).success).toBe(true)
    expect(
      schema.safeParse({ ...base, start_button_group: 'signin', pdf_preview_group: 'page1' })
        .success,
    ).toBe(true)
    expect(schema.safeParse({ ...base, pdf_preview_group: null }).success).toBe(false)
    expect(schema.safeParse({ ...base, pdf_preview_group: 'page2' }).success).toBe(false)
  })

  it('pdf_preview_tapped says which gesture it was', () => {
    const schema = eventSchemas[PRODUCT_EVENTS.PDF_PREVIEW_TAPPED]
    for (const gesture of ['click', 'contextmenu', 'hold']) {
      expect(schema.safeParse({ lesson_id: 'lesson-1', gesture }).success).toBe(true)
    }
    expect(schema.safeParse({ lesson_id: 'lesson-1', gesture: 'swipe' }).success).toBe(false)
  })
})

describe('guestGroupProperties()', () => {
  it('names both groups', () => {
    expect(guestGroupProperties({ startButton: 'signin', pdfPreview: 'none' })).toEqual({
      start_button_group: 'signin',
      pdf_preview_group: 'none',
    })
  })

  it('leaves out a test the guest is not in', () => {
    expect(guestGroupProperties({ startButton: null, pdfPreview: 'page1' })).toEqual({
      pdf_preview_group: 'page1',
    })
    expect(guestGroupProperties({ startButton: null, pdfPreview: null })).toEqual({})
  })
})

describe('system events from the lesson page', () => {
  const step = systemEventSchemas[SYSTEM_EVENTS.PDF_PREVIEW_STEP]
  const viewed = systemEventSchemas[SYSTEM_EVENTS.GUEST_LESSON_VIEWED]

  it('pdf_preview_step: only tapped carries a gesture', () => {
    expect(step.safeParse({ lesson_id: 'l1', step: 'seen' }).success).toBe(true)
    expect(step.safeParse({ lesson_id: 'l1', step: 'tapped', gesture: 'hold' }).success).toBe(true)
    expect(step.safeParse({ lesson_id: 'l1', step: 'tapped' }).success).toBe(false)
    expect(step.safeParse({ lesson_id: 'l1', step: 'seen', gesture: 'click' }).success).toBe(false)
    expect(step.safeParse({ lesson_id: 'l1', step: 'scrolled' }).success).toBe(false)
  })

  it('guest_lesson_viewed: groups by name or not at all, nothing else', () => {
    const base = { lesson_id: 'l1', has_pdf_preview: true }
    expect(viewed.safeParse({ ...base, pdf_preview_group: 'page1' }).success).toBe(true)
    expect(viewed.safeParse({ ...base, pdf_preview_group: null }).success).toBe(false)
    expect(viewed.safeParse({ ...base, email: 'a@b.c' }).success).toBe(false)
  })
})
