import { NextRequest } from 'next/server'
import { z } from 'zod'

import { getWebUser } from '@/infra/web-api/mongo-payload'
import { toLevel } from '@/infra/math/equation/equation_independence'
import { INDEPENDENCE_KINDS, INDEPENDENCE_TOP } from '@/lib/exercises/independenceKinds'
import { findIndependenceLevel, saveIndependenceLevel } from '@/server/services/independence-level'

const KindSchema = z.enum(INDEPENDENCE_KINDS)

const invalid = (error: z.ZodError) =>
  Response.json({ error: 'Invalid request', details: error.flatten() }, { status: 400 })

/**
 * The signed-in student's level for one kind of block (`?kind=equation` or
 * `?kind=algebra`); `level: null` before they have one.
 */
export async function GET(request: NextRequest) {
  const user = await getWebUser(request.headers)
  if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const kind = KindSchema.safeParse(request.nextUrl.searchParams.get('kind'))
  if (!kind.success) return invalid(kind.error)

  return Response.json({ level: await findIndependenceLevel(user.id, kind.data) })
}

export async function PUT(request: NextRequest) {
  const user = await getWebUser(request.headers)
  if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const kind = KindSchema.safeParse(request.nextUrl.searchParams.get('kind'))
  if (!kind.success) return invalid(kind.error)

  const top = INDEPENDENCE_TOP[kind.data]
  const parsed = z
    .object({ level: z.number().int().min(1).max(top) })
    .safeParse(await request.json().catch(() => null))
  if (!parsed.success) return invalid(parsed.error)

  const level = toLevel(parsed.data.level, top)
  await saveIndependenceLevel(user.id, kind.data, level)
  return Response.json({ success: true, level })
}
