/**
 * A student's independence level in dynamic equations (1 choose a move … 4
 * write it all), kept on their user-stats doc. One level per student, shared
 * by every dynamic equation block.
 */
import { getContentDb } from '@/infra/db/content-db'
import { toLevel, type IndependenceLevel } from '@/infra/math/equation/equation_independence'
import { USER_STATS_COLLECTION, getOrCreateUserStats, userFilter } from '@/server/web-api/progress'

/** The saved level, or null for a student who has not reached one yet. */
export async function findEquationIndependenceLevel(
  userId: string,
): Promise<IndependenceLevel | null> {
  const db = await getContentDb()
  const stats = await db
    .collection(USER_STATS_COLLECTION)
    .findOne(userFilter(userId), { projection: { equationIndependenceLevel: 1 } })
  const level = stats?.equationIndependenceLevel
  return typeof level === 'number' ? toLevel(level) : null
}

/** Save the level, creating the student's user-stats doc if they have none yet. */
export async function saveEquationIndependenceLevel(
  userId: string,
  level: IndependenceLevel,
): Promise<void> {
  await getOrCreateUserStats(userId)
  const db = await getContentDb()
  await db.collection(USER_STATS_COLLECTION).updateOne(userFilter(userId), {
    $set: { equationIndependenceLevel: level, updatedAt: new Date() },
  })
}
