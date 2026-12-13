/**
 * One-time login codes
 *
 * @fileType service
 * @domain auth
 * @pattern one-time-code-login
 * @ai-summary Issues and checks the 6-digit one-time codes behind WhatsApp and email login. One live code per recipient, stored only as an HMAC, expiring after 10 minutes or 5 wrong guesses.
 */

import { createHmac, randomInt, timingSafeEqual } from 'crypto'
import type { Collection, Document } from 'mongodb'

import { getContentDb } from '@/infra/db/content-db'
import { logger } from '@/infra/utils/logger'

export const CODE_TTL_MINUTES = 10
const CODE_TTL_MS = CODE_TTL_MINUTES * 60 * 1000
export const MAX_CODE_ATTEMPTS = 5

/**
 * - `invalid`   wrong code, guesses left;
 * - `exhausted` wrong code, and it was the last allowed guess — the code is dead;
 * - `expired`   no live code: never issued, timed out, used, or already exhausted.
 */
export type CodeCheckResult = 'ok' | 'invalid' | 'exhausted' | 'expired'

export interface LoginCodeStore {
  issue: (recipient: string) => Promise<string>
  check: (recipient: string, code: string) => Promise<CodeCheckResult>
}

/**
 * Six digits is a small space, so a plain hash would be reversible from a
 * database dump in milliseconds. Keying it with the server secret means a
 * leaked row is useless without the secret too.
 */
function hashCode(recipient: string, code: string): string {
  const secret = process.env.PAYLOAD_SECRET
  if (!secret) throw new Error('PAYLOAD_SECRET is required')
  return createHmac('sha256', secret).update(`${recipient}:${code}`).digest('hex')
}

/**
 * One store per channel, each in its own collection. `recipientField` is the
 * field the phone or email is kept under, so the index names and document
 * shape match what the WhatsApp collection already holds.
 */
export function createLoginCodeStore(options: {
  collection: string
  recipientField: string
}): LoginCodeStore {
  const { collection: name, recipientField } = options
  let indexesEnsured: Promise<void> | null = null

  async function codes(): Promise<Collection<Document>> {
    const collection = (await getContentDb()).collection(name)
    if (!indexesEnsured) {
      indexesEnsured = Promise.all([
        collection.createIndex(
          { [recipientField]: 1 },
          { unique: true, name: `${name}_${recipientField}` },
        ),
        // Cleanup only — expiry is enforced by the queries below.
        collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0, name: `${name}_ttl` }),
      ])
        .then(() => undefined)
        .catch((err: unknown) => {
          indexesEnsured = null
          logger.warn({ err, collection: name }, 'Failed to ensure login code indexes')
        })
    }
    await indexesEnsured
    return collection
  }

  /**
   * Create a fresh code for `recipient`, replacing any earlier one so only the
   * most recent message works. Returns the plain code for sending; it is never
   * stored.
   */
  async function issue(recipient: string): Promise<string> {
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
    const now = new Date()
    await (
      await codes()
    ).replaceOne(
      { [recipientField]: recipient },
      {
        [recipientField]: recipient,
        codeHash: hashCode(recipient, code),
        attempts: 0,
        expiresAt: new Date(now.getTime() + CODE_TTL_MS),
        createdAt: now,
      },
      { upsert: true },
    )
    return code
  }

  /**
   * Check `code` against the live code for `recipient`. A correct code is
   * consumed so it cannot be replayed. Every guess counts toward the attempt
   * limit, claimed atomically before comparing so parallel guesses cannot
   * exceed it.
   */
  async function check(recipient: string, code: string): Promise<CodeCheckResult> {
    const collection = await codes()
    const claimed = await collection.findOneAndUpdate(
      {
        [recipientField]: recipient,
        expiresAt: { $gt: new Date() },
        attempts: { $lt: MAX_CODE_ATTEMPTS },
      },
      { $inc: { attempts: 1 } },
      { returnDocument: 'after' },
    )
    if (!claimed || typeof claimed.codeHash !== 'string') return 'expired'

    const expected = Buffer.from(claimed.codeHash, 'hex')
    const actual = Buffer.from(hashCode(recipient, code), 'hex')
    if (!timingSafeEqual(expected, actual)) {
      return claimed.attempts >= MAX_CODE_ATTEMPTS ? 'exhausted' : 'invalid'
    }

    // Conditional on the hash so a code issued in between is left alone.
    const consumed = await collection.deleteOne({
      [recipientField]: recipient,
      codeHash: claimed.codeHash,
    })
    return consumed.deletedCount === 1 ? 'ok' : 'expired'
  }

  return { issue, check }
}
