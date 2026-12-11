/**
 * Rate limits for one-time-code login
 *
 * @fileType service
 * @domain auth
 * @pattern one-time-code-login
 * @ai-summary Shared rate-limit helpers for WhatsApp and email code login. Keys are hashed so the rate-limit collection never holds raw IPs or addresses.
 */

import { createHash } from 'crypto'

import { rateLimit } from '@/infra/security/rate-limit'

export interface LimitWindow {
  limit: number
  windowMs: number
}

/** Rate-limit keys never hold the raw IP or email. */
export function hashedKey(value: string): string {
  return createHash('sha256').update(value).digest('hex').slice(0, 32)
}

export async function withinLimit(key: string, window: LimitWindow): Promise<boolean> {
  return (await rateLimit({ key, ...window })).allowed
}
