/**
 * PATCH /api/users/me/details — saves the personal details the signed-in user
 * edits on /me (name, city, study group, mobile). Class, school and email are
 * not accepted: they aren't the user's to change here.
 *
 * @fileType api-route
 * @domain account
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

import { createRequestLogger } from '@/infra/utils/logger/logger'
import { getWebUser } from '@/infra/web-api/mongo-payload'
import { personalDetailsSchema, savePersonalDetails } from '@/server/services/personal-details'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  const requestId = request.headers.get('x-request-id') || crypto.randomUUID()
  const headers = { 'Cache-Control': 'no-store', 'x-request-id': requestId }
  const log = createRequestLogger(requestId)
  const user = await getWebUser(request.headers)

  if (!user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers })
  }

  const parsed = personalDetailsSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400, headers })
  }

  try {
    await savePersonalDetails(String(user.id), parsed.data)
    return NextResponse.json({ ok: true }, { headers })
  } catch (error) {
    log.error(
      { err: error instanceof Error ? { message: error.message, stack: error.stack } : error },
      'personal-details: failed to save',
    )
    return NextResponse.json({ error: 'Failed to save details' }, { status: 500, headers })
  }
}
