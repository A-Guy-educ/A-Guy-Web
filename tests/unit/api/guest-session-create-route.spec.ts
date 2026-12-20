/**
 * POST /api/internal/guest-session/create — the split-test groups in the
 * signed loopback body reach the guest-sessions writer, validated the same way
 * as `device`: anything malformed is dropped, not stored.
 */

import { NextRequest } from 'next/server'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { signGuestPayload } from '@/infra/analytics/guest-session-signing'

const mockRecordGuestSession = vi.hoisted(() => vi.fn())

vi.mock('@/server/services/guest-sessions/guest-session-writer', () => ({
  recordGuestSession: mockRecordGuestSession,
}))

const SECRET = 'test-secret'
const SESSION_ID = '3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e'

async function post(payload: Record<string, unknown>) {
  const { POST } = await import('@/app/api/internal/guest-session/create/route')
  const body = JSON.stringify({ sessionId: SESSION_ID, landing: null, ...payload })
  const request = new NextRequest('https://www.aguy.co.il/api/internal/guest-session/create', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-signature': await signGuestPayload(body, SECRET),
    },
    body,
  })
  return (await POST(request)).status
}

const recordedOptions = () => mockRecordGuestSession.mock.calls[0]?.[2]

describe('POST /api/internal/guest-session/create — experiments', () => {
  beforeAll(async () => {
    await import('@/app/api/internal/guest-session/create/route')
  }, 60_000)

  beforeEach(() => {
    vi.stubEnv('PAYLOAD_SECRET', SECRET)
    mockRecordGuestSession.mockReset()
    mockRecordGuestSession.mockResolvedValue(undefined)
  })

  afterEach(() => vi.unstubAllEnvs())

  it('passes the browser’s start-button group through to the guest-sessions doc', async () => {
    expect(await post({ experiments: { startButton: 'signin' } })).toBe(204)
    expect(recordedOptions()?.experiments).toEqual({ startButton: 'signin' })
  })

  it('still passes a try-first-exercise group through, alongside the start-button one', async () => {
    expect(await post({ experiments: { tryFirstExercise: 'try', startButton: 'popup' } })).toBe(204)
    expect(recordedOptions()?.experiments).toEqual({
      tryFirstExercise: 'try',
      startButton: 'popup',
    })
  })

  it('passes the browser’s pdf-preview group through, alongside the start-button one', async () => {
    expect(await post({ experiments: { startButton: 'popup', pdfPreview: 'page1' } })).toBe(204)
    expect(recordedOptions()?.experiments).toEqual({ startButton: 'popup', pdfPreview: 'page1' })
  })

  it('drops a malformed group instead of storing it', async () => {
    expect(await post({ experiments: { startButton: 'everything', pdfPreview: 'all' } })).toBe(204)
    expect(recordedOptions()?.experiments).toBeNull()
  })

  it('records sessions without a group (forced group, older clients) unchanged', async () => {
    expect(await post({})).toBe(204)
    expect(recordedOptions()?.experiments).toBeNull()
  })
})
