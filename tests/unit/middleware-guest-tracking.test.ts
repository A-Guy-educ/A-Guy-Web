/**
 * Middleware → internal loopback wiring for the guest funnel:
 * - human first touch → signed guest-session insert carrying landing data
 * - UA-detected bot   → signed bot-hit increment, no guest cookie
 */

import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const afterCallbacks = vi.hoisted(() => [] as Array<() => unknown>)

vi.mock('next/server', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/server')>()
  return { ...actual, after: (cb: () => unknown) => void afterCallbacks.push(cb) }
})

import { signGuestPayload } from '@/infra/analytics/guest-session-signing'
import { middleware } from '@/middleware'

const CHROME =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'
const SECRET = 'test-secret'

function request(path: string, headers: Record<string, string>) {
  return new NextRequest(new URL(path, 'https://www.aguy.co.il'), {
    headers: { host: 'www.aguy.co.il', ...headers },
  })
}

async function flushLoopbacks(fetchMock: ReturnType<typeof vi.fn>) {
  // One at a time: each callback awaits an async HMAC before fetching, so running them
  // concurrently lets fetch calls land out of request order.
  for (const cb of afterCallbacks) await cb()
  return fetchMock.mock.calls.map(([url, init]) => ({
    path: new URL(String(url)).pathname,
    body: String((init as RequestInit).body),
    signature: (init as { headers: Record<string, string> }).headers['x-signature'],
  }))
}

describe('middleware guest tracking', () => {
  let fetchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    afterCallbacks.length = 0
    vi.stubEnv('PAYLOAD_SECRET', SECRET)
    fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('sends landing attribution with the signed insert for a human first touch', async () => {
    const response = middleware(
      request('/courses/m/chapters/c/lessons/l?utm_source=fb&secret=1', {
        'user-agent': CHROME,
        referer: 'https://l.facebook.com/',
      }),
    )
    const cookie = response.cookies.get('guest_session_id')?.value
    expect(cookie).toBeTruthy()

    const [call] = await flushLoopbacks(fetchMock)
    expect(call?.path).toBe('/api/internal/guest-session/create')
    expect(JSON.parse(call!.body)).toEqual({
      sessionId: cookie,
      landing: {
        landingPath: '/courses/m/chapters/c/lessons/l',
        landingType: 'lesson',
        referrerHost: 'l.facebook.com',
        utmSource: 'fb',
        utmMedium: null,
        utmCampaign: null,
      },
      device: { platform: 'computer', inApp: null },
      experiments: {
        startButton: response.cookies.get('start_button')?.value,
        pdfPreview: response.cookies.get('pdf_preview')?.value,
      },
    })
    expect(call?.signature).toBe(await signGuestPayload(call!.body, SECRET))
    expect(call!.body).not.toContain('secret=1')
  })

  it('counts a bot hit by category and mints no guest cookie', async () => {
    const response = middleware(request('/start', { 'user-agent': 'GPTBot/1.2' }))
    expect(response.cookies.get('guest_session_id')).toBeUndefined()

    const calls = await flushLoopbacks(fetchMock)
    expect(calls).toHaveLength(1)
    expect(calls[0]?.path).toBe('/api/internal/bot-hits/record')
    expect(JSON.parse(calls[0]!.body)).toEqual({ category: 'ai-crawler' })
  })

  it('marks a signed-in browser as known, once', () => {
    const fresh = middleware(request('/', { 'user-agent': CHROME, cookie: 'payload-token=abc' }))
    expect(fresh.cookies.get('known_student')?.value).toBe('1')
    expect(fresh.cookies.get('known_student')?.maxAge).toBe(365 * 24 * 60 * 60)

    const marked = middleware(
      request('/', { 'user-agent': CHROME, cookie: 'payload-token=abc; known_student=1' }),
    )
    expect(marked.cookies.get('known_student')).toBeUndefined()

    const asset = middleware(
      request('/logo.png', { 'user-agent': CHROME, cookie: 'payload-token=abc' }),
    )
    expect(asset.cookies.get('known_student')).toBeUndefined()
  })

  it('records the device of the first page load, in-app browser included', async () => {
    middleware(
      request('/', {
        'user-agent':
          'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 312.0.0.32.112',
      }),
    )
    const [call] = await flushLoopbacks(fetchMock)
    expect(JSON.parse(call!.body).device).toEqual({ platform: 'ios', inApp: 'instagram' })
  })

  it('flags a logged-out visit from a known browser as returning', async () => {
    const response = middleware(request('/', { 'user-agent': CHROME, cookie: 'known_student=1' }))
    expect(response.cookies.get('guest_session_id')?.value).toBeTruthy()

    const [call] = await flushLoopbacks(fetchMock)
    expect(call?.path).toBe('/api/internal/guest-session/create')
    expect(JSON.parse(call!.body).returningBrowser).toBe(true)
  })

  describe('split-test groups', () => {
    const GUEST_ID = '3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e'
    const forwarded = (response: Response, header: string) =>
      response.headers.get(`x-middleware-request-${header}`)

    afterEach(() => vi.restoreAllMocks())

    it.each([
      [0.2, 'signin'],
      [0.7, 'popup'],
    ])(
      'gives a new browser a start-button group (random %s → %s), stored and forwarded to the render',
      async (roll, group) => {
        vi.spyOn(Math, 'random').mockReturnValue(roll)
        const response = middleware(
          request('/courses/m/chapters/c/lessons/l', { 'user-agent': CHROME }),
        )

        const cookie = response.cookies.get('start_button')
        expect(cookie?.value).toBe(group)
        expect(cookie?.httpOnly).toBe(true)
        expect(response.cookies.get('guest_session_id')?.httpOnly).toBe(true)
        // The render of this same request can't see the response cookie.
        expect(forwarded(response, 'x-start-button')).toBe(group)

        const [call] = await flushLoopbacks(fetchMock)
        expect(JSON.parse(call!.body).experiments.startButton).toBe(group)
      },
    )

    it.each([
      [0.2, 'page1'],
      [0.7, 'none'],
    ])(
      'gives a new browser a pdf-preview group (random %s → %s), stored and forwarded to the render',
      async (roll, group) => {
        vi.spyOn(Math, 'random').mockReturnValue(roll)
        const response = middleware(
          request('/courses/m/chapters/c/lessons/l', { 'user-agent': CHROME }),
        )

        const cookie = response.cookies.get('pdf_preview')
        expect(cookie?.value).toBe(group)
        expect(cookie?.httpOnly).toBe(true)
        expect(forwarded(response, 'x-pdf-preview')).toBe(group)

        const [call] = await flushLoopbacks(fetchMock)
        expect(JSON.parse(call!.body).experiments.pdfPreview).toBe(group)
      },
    )

    it('draws the pdf-preview group separately from the start-button one', async () => {
      vi.spyOn(Math, 'random').mockReturnValueOnce(0.2).mockReturnValueOnce(0.7)
      const first = middleware(request('/courses/m/chapters/c/lessons/l', { 'user-agent': CHROME }))
      vi.spyOn(Math, 'random').mockReturnValueOnce(0.7).mockReturnValueOnce(0.2)
      const second = middleware(
        request('/courses/m/chapters/c/lessons/l', { 'user-agent': CHROME }),
      )

      expect(first.cookies.get('start_button')?.value).toBe('signin')
      expect(first.cookies.get('pdf_preview')?.value).toBe('none')
      expect(second.cookies.get('start_button')?.value).toBe('popup')
      expect(second.cookies.get('pdf_preview')?.value).toBe('page1')

      const calls = await flushLoopbacks(fetchMock)
      expect(calls.map((call) => JSON.parse(call.body).experiments)).toEqual([
        { startButton: 'signin', pdfPreview: 'none' },
        { startButton: 'popup', pdfPreview: 'page1' },
      ])
    })

    it('runs no email-option test: email sign-in is offered to everyone, not split', async () => {
      vi.stubEnv('EMAIL_LOGIN_ENABLED', 'true')
      vi.stubEnv('RESEND_API_KEY', 're_test')
      const response = middleware(
        request('/courses/m/chapters/c/lessons/l', { 'user-agent': CHROME }),
      )
      expect(response.cookies.get('email_option')).toBeUndefined()
      expect(forwarded(response, 'x-email-option')).toBeNull()

      const [call] = await flushLoopbacks(fetchMock)
      expect(JSON.parse(call!.body).experiments).not.toHaveProperty('emailOption')
    })

    it('no longer puts new browsers in the ended try-first-exercise test', async () => {
      const response = middleware(
        request('/courses/m/chapters/c/lessons/l', { 'user-agent': CHROME }),
      )
      expect(response.cookies.get('try_first_exercise')).toBeUndefined()
      expect(forwarded(response, 'x-try-first-exercise')).toBeNull()

      const [call] = await flushLoopbacks(fetchMock)
      expect(JSON.parse(call!.body).experiments).not.toHaveProperty('tryFirstExercise')
    })

    it('forwards a returning browser’s groups from its cookies, never a client-sent header', () => {
      const response = middleware(
        request('/courses/m/chapters/c/lessons/l', {
          'user-agent': CHROME,
          cookie: `guest_session_id=${GUEST_ID}; start_button=popup; try_first_exercise=popup; pdf_preview=none`,
          'x-start-button': 'signin',
          'x-try-first-exercise': 'try',
          'x-pdf-preview': 'page1',
        }),
      )
      expect(forwarded(response, 'x-start-button')).toBe('popup')
      expect(forwarded(response, 'x-try-first-exercise')).toBe('popup')
      expect(forwarded(response, 'x-pdf-preview')).toBe('none')
      expect(response.cookies.get('start_button')).toBeUndefined()
      expect(response.cookies.get('pdf_preview')).toBeUndefined()
    })

    it('leaves a browser whose session predates the test out of it', () => {
      const response = middleware(
        request('/courses/m/chapters/c/lessons/l', {
          'user-agent': CHROME,
          cookie: `guest_session_id=${GUEST_ID}`,
          'x-start-button': 'signin',
          'x-try-first-exercise': 'try',
          'x-pdf-preview': 'page1',
        }),
      )
      expect(forwarded(response, 'x-start-button')).toBeNull()
      expect(forwarded(response, 'x-try-first-exercise')).toBeNull()
      expect(forwarded(response, 'x-pdf-preview')).toBeNull()
      expect(response.cookies.get('start_button')).toBeUndefined()
      expect(response.cookies.get('pdf_preview')).toBeUndefined()
    })

    it('keeps the group cookie on the sign-in redirect of a first hit', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.2)
      const response = middleware(request('/study', { 'user-agent': CHROME }))
      expect(response.status).toBe(307)
      expect(response.cookies.get('start_button')?.value).toBe('signin')
      expect(response.cookies.get('pdf_preview')?.value).toBe('page1')
    })
  })

  it('tracks nothing for signed-in visitors or returning guests', async () => {
    middleware(request('/', { 'user-agent': CHROME, cookie: 'payload-token=abc' }))
    middleware(
      request('/', {
        'user-agent': CHROME,
        cookie: 'guest_session_id=3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e',
      }),
    )
    expect(await flushLoopbacks(fetchMock)).toEqual([])
  })
})
