/**
 * /api/stats/independence-level?kind=…: the student's independence level in
 * dynamic equations and in algebra, each kept on their user-stats doc.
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

const url = (kind: string | null) =>
  `http://localhost/api/stats/independence-level${kind === null ? '' : `?kind=${kind}`}`

async function get(kind: string | null = 'equation') {
  const { GET } = await import('@/app/api/stats/independence-level/route')
  const response = await GET(new NextRequest(url(kind)))
  return { status: response.status, body: await response.json() }
}

async function put(body: unknown, kind: string | null = 'equation') {
  const { PUT } = await import('@/app/api/stats/independence-level/route')
  const response = await PUT(
    new NextRequest(url(kind), {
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

describe('GET /api/stats/independence-level', () => {
  it('refuses a signed-out visitor, so the page keeps the level in memory', async () => {
    mockGetWebUser.mockResolvedValue(null)

    expect(await get()).toEqual({ status: 401, body: { error: 'Unauthorized' } })
  })

  it('reports no level for a student who has not reached one', async () => {
    expect(await get()).toEqual({ status: 200, body: { level: null } })
    expect(await get('algebra')).toEqual({ status: 200, body: { level: null } })
  })

  it("reports the student's saved level for each kind", async () => {
    seed({
      'user-stats': [
        statsDoc(USER_ID, { equationIndependenceLevel: 3, algebraIndependenceLevel: 2 }),
      ],
    })

    expect((await get('equation')).body).toEqual({ level: 3 })
    expect((await get('algebra')).body).toEqual({ level: 2 })
  })

  it("keeps a stored level within the kind's levels (equations 1–4, algebra 1–3)", async () => {
    seed({
      'user-stats': [
        statsDoc(USER_ID, { equationIndependenceLevel: 9, algebraIndependenceLevel: 4 }),
      ],
    })

    expect((await get('equation')).body).toEqual({ level: 4 })
    expect((await get('algebra')).body).toEqual({ level: 3 })
  })

  it.each([
    ['no kind', null],
    ['an unknown kind', 'geometry'],
  ])('rejects %s', async (_label, kind) => {
    const result = await get(kind)

    expect(result.status).toBe(400)
    expect(result.body.error).toBe('Invalid request')
  })
})

describe('PUT /api/stats/independence-level', () => {
  it("writes the level to the student's user-stats doc and nobody else's", async () => {
    const { status, body } = await put({ level: 3 })

    expect(status).toBe(200)
    expect(body).toEqual({ success: true, level: 3 })
    expect(statsOf(USER_ID)).toMatchObject({ equationIndependenceLevel: 3, currentStreak: 2 })
    expect(statsOf(OTHER_ID)).toMatchObject({ equationIndependenceLevel: 4 })
    expect((await get()).body).toEqual({ level: 3 })
  })

  it('saves the algebra level apart from the equation level', async () => {
    await put({ level: 4 }, 'equation')
    const { status, body } = await put({ level: 2 }, 'algebra')

    expect(status).toBe(200)
    expect(body).toEqual({ success: true, level: 2 })
    expect(statsOf(USER_ID)).toMatchObject({
      equationIndependenceLevel: 4,
      algebraIndependenceLevel: 2,
    })
    expect((await get('algebra')).body).toEqual({ level: 2 })
    expect((await get('equation')).body).toEqual({ level: 4 })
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
    ['an equation level above 4', { level: 5 }, 'equation'],
    ['an algebra level above 3', { level: 4 }, 'algebra'],
    ['a level below 1', { level: 0 }, 'equation'],
    ['a fractional level', { level: 2.5 }, 'equation'],
    ['a level as text', { level: '2' }, 'equation'],
    ['no level', {}, 'equation'],
    ['a body that is not JSON', 'not json', 'equation'],
    ['no kind', { level: 2 }, null],
    ['an unknown kind', { level: 2 }, 'geometry'],
  ])('rejects %s', async (_label, body, kind) => {
    const result = await put(body, kind)

    expect(result.status).toBe(400)
    expect(result.body.error).toBe('Invalid request')
    expect(db.current!.touched('user-stats', 'updateOne')).toBe(false)
  })
})
