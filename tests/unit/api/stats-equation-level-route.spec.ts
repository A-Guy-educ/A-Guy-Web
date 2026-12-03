/**
 * /api/stats/equation-level: the student's independence level in dynamic
 * equations, kept on their user-stats doc.
 */

import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { mockContentDb, type Doc } from './helpers/fake-content-db'

const db = vi.hoisted(() => ({ current: null as ReturnType<typeof mockContentDb> | null }))
const mockGetWebUser = vi.hoisted(() => vi.fn())

vi.mock('@/infra/db/content-db', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/infra/db/content-db')>()
  return { ...actual, getContentDb: async () => db.current!.db }
})

vi.mock('@/infra/web-api/mongo-payload', () => ({ getWebUser: mockGetWebUser }))

const USER_ID = 'user-1'
const OTHER_ID = 'user-2'

function seed(seedData: Record<string, Doc[]> = {}) {
  db.current = mockContentDb(seedData)
  return db.current
}

const statsDoc = (user: string, overrides: Doc = {}): Doc => ({
  _id: `stats-${user}`,
  user,
  currentStreak: 2,
  ...overrides,
})

async function get() {
  const { GET } = await import('@/app/api/stats/equation-level/route')
  const response = await GET(new NextRequest('http://localhost/api/stats/equation-level'))
  return { status: response.status, body: await response.json() }
}

async function put(body: unknown) {
  const { PUT } = await import('@/app/api/stats/equation-level/route')
  const response = await PUT(
    new NextRequest('http://localhost/api/stats/equation-level', {
      method: 'PUT',
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  )
  return { status: response.status, body: await response.json() }
}

const statsOf = (user: string) =>
  db.current!.collections['user-stats'].find((doc) => doc.user === user)

beforeEach(() => {
  seed({ 'user-stats': [statsDoc(USER_ID), statsDoc(OTHER_ID, { equationIndependenceLevel: 4 })] })
  mockGetWebUser.mockReset().mockResolvedValue({ id: USER_ID })
})

describe('GET /api/stats/equation-level', () => {
  it('refuses a signed-out visitor, so the page keeps the level in memory', async () => {
    mockGetWebUser.mockResolvedValue(null)

    expect(await get()).toEqual({ status: 401, body: { error: 'Unauthorized' } })
  })

  it('reports no level for a student who has not reached one', async () => {
    expect(await get()).toEqual({ status: 200, body: { level: null } })
  })

  it("reports the student's saved level", async () => {
    seed({ 'user-stats': [statsDoc(USER_ID, { equationIndependenceLevel: 3 })] })

    expect((await get()).body).toEqual({ level: 3 })
  })

  it('keeps a stored level within 1–4', async () => {
    seed({ 'user-stats': [statsDoc(USER_ID, { equationIndependenceLevel: 9 })] })

    expect((await get()).body).toEqual({ level: 4 })
  })
})

describe('PUT /api/stats/equation-level', () => {
  it("writes the level to the student's user-stats doc and nobody else's", async () => {
    const { status, body } = await put({ level: 3 })

    expect(status).toBe(200)
    expect(body).toEqual({ success: true, level: 3 })
    expect(statsOf(USER_ID)).toMatchObject({ equationIndependenceLevel: 3, currentStreak: 2 })
    expect(statsOf(OTHER_ID)).toMatchObject({ equationIndependenceLevel: 4 })
    expect((await get()).body).toEqual({ level: 3 })
  })

  it('creates the user-stats doc for a student who has none yet', async () => {
    seed({ 'user-stats': [] })

    await put({ level: 2 })

    expect(statsOf(USER_ID)).toMatchObject({ equationIndependenceLevel: 2, currentStreak: 0 })
  })

  it('refuses a signed-out visitor without writing', async () => {
    mockGetWebUser.mockResolvedValue(null)

    expect((await put({ level: 2 })).status).toBe(401)
    expect(db.current!.touched('user-stats', 'updateOne')).toBe(false)
  })

  it.each([
    ['a level above 4', { level: 5 }],
    ['a level below 1', { level: 0 }],
    ['a fractional level', { level: 2.5 }],
    ['a level as text', { level: '2' }],
    ['no level', {}],
    ['a body that is not JSON', 'not json'],
  ])('rejects %s', async (_label, body) => {
    const result = await put(body)

    expect(result.status).toBe(400)
    expect(result.body.error).toBe('Invalid request')
    expect(db.current!.touched('user-stats', 'updateOne')).toBe(false)
  })
})
