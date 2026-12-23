/**
 * Display names for class teachers, for the /join class picker ("ט׳ 1/2 ·
 * המורה גיא"). Teachers go by first name in class, so it's the first name the
 * teacher app saved, else the first word of `name`.
 *
 * @fileType service
 * @domain classroom
 * @pattern service
 * @ai-summary Maps teacher user ids to the first name shown next to their class on /join
 */

import type { Document } from 'mongodb'

import { getContentDb } from '@/infra/db/content-db'
import { idCandidates } from '@/server/web-api/progress'

const USERS_COLLECTION = 'users'

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

function firstName(user: Document): string | null {
  return text(user.firstName) || text(user.name).split(/\s+/)[0] || null
}

/** Teacher id → first name; ids without a user or a name are left out. */
export async function findTeacherNames(teacherIds: string[]): Promise<Map<string, string>> {
  const ids = [...new Set(teacherIds)]
  if (ids.length === 0) return new Map()

  const db = await getContentDb()
  const users = await db
    .collection(USERS_COLLECTION)
    .find({ _id: { $in: ids.flatMap(idCandidates) } } as Document, {
      projection: { firstName: 1, name: 1 },
    })
    .toArray()

  return new Map(
    users.flatMap((user) => {
      const name = firstName(user)
      return name ? [[String(user._id), name] as const] : []
    }),
  )
}
