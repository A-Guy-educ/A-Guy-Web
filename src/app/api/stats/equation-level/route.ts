import { NextRequest } from 'next/server'
import { z } from 'zod'

import { getWebUser } from '@/infra/web-api/mongo-payload'
import {
  findEquationIndependenceLevel,
  saveEquationIndependenceLevel,
} from '@/server/services/equation-independence'

const PutSchema = z.object({
  level: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
})

/** The signed-in student's level in dynamic equations; `level: null` before they have one. */
export async function GET(request: NextRequest) {
  const user = await getWebUser(request.headers)
  if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  return Response.json({ level: await findEquationIndependenceLevel(user.id) })
}

export async function PUT(request: NextRequest) {
  const user = await getWebUser(request.headers)
  if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const parsed = PutSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return Response.json(
      { error: 'Invalid request', details: parsed.error.flatten() },
      { status: 400 },
    )
  }

  await saveEquationIndependenceLevel(user.id, parsed.data.level)
  return Response.json({ success: true, level: parsed.data.level })
}
