/**
 * A student's independence levels, kept on their user-stats doc: one for
 * dynamic equations and one for algebra techniques, each shared by every block
 * of its kind.
 */
import { getContentDb } from '@/infra/db/content-db'
import { toLevel, type IndependenceLevel } from '@/infra/math/equation/equation_independence'
import { INDEPENDENCE_TOP, type IndependenceKind } from '@/lib/exercises/independenceKinds'
import { USER_STATS_COLLECTION, getOrCreateUserStats, userFilter } from '@/server/web-api/progress'

const FIELDS: Record<IndependenceKind, string> = {
  equation: 'equationIndependenceLevel',
  algebra: 'algebraIndependenceLevel',
}

/** The saved level, or null for a student who has not reached one yet. */
export async function findIndependenceLevel(
  userId: string,
  kind: IndependenceKind,
): Promise<IndependenceLevel | null> {
  const field = FIELDS[kind]
  const db = await getContentDb()
  const stats = await db
    .collection(USER_STATS_COLLECTION)
    .findOne(userFilter(userId), { projection: { [field]: 1 } })
  const level = stats?.[field]
  return typeof level === 'number' ? toLevel(level, INDEPENDENCE_TOP[kind]) : null
}

/** Save the level, creating the student's user-stats doc if they have none yet. */
export async function saveIndependenceLevel(
  userId: string,
  kind: IndependenceKind,
  level: IndependenceLevel,
): Promise<void> {
  await getOrCreateUserStats(userId)
  const db = await getContentDb()
  await db.collection(USER_STATS_COLLECTION).updateOne(userFilter(userId), {
    $set: { [FIELDS[kind]]: level, updatedAt: new Date() },
  })
}
