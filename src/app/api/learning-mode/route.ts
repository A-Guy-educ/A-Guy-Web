/**
 * POST /api/learning-mode — saves a class student's class / solo pick from the
 * header switch. Switching to class also returns the class's course page, where
 * the student lands. 409 for anyone on no class roster: they have no switch.
 *
 * @fileType api-route
 * @domain classroom
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { z } from 'zod'

import { LEARNING_MODES } from '@/infra/learning-state/learning-mode'
import { createRequestLogger } from '@/infra/utils/logger/logger'
import { getWebUser } from '@/infra/web-api/mongo-payload'
import { setLearningMode } from '@/server/services/classroom/learning-mode'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const bodySchema = z.object({ mode: z.enum(LEARNING_MODES) })

export async function POST(request: NextRequest): Promise<NextResponse> {
  const requestId = request.headers.get('x-request-id') || crypto.randomUUID()
  const headers = { 'Cache-Control': 'no-store', 'x-request-id': requestId }
  const log = createRequestLogger(requestId)
  const user = await getWebUser(request.headers)

  if (!user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers })
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400, headers })
  }

  try {
    const result = await setLearningMode(String(user.id), parsed.data.mode)
    if (result.status === 'not_class_student') {
      return NextResponse.json({ error: 'Not in a class' }, { status: 409, headers })
    }
    const courseHref = result.classCourseSlug
      ? `/courses/${encodeURIComponent(result.classCourseSlug)}`
      : null
    return NextResponse.json({ mode: result.mode, courseHref }, { headers })
  } catch (error) {
    log.error(
      { err: error instanceof Error ? { message: error.message, stack: error.stack } : error },
      'learning-mode: failed to save the mode',
    )
    return NextResponse.json({ error: 'Failed to save the mode' }, { status: 500, headers })
  }
}
