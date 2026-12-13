// @vitest-environment jsdom
/**
 * "Code sent to X", kept so a phone coming back from the mail app lands on the
 * code step: survives a reload, dies with the code, and is a per-student key.
 */

import { afterEach, describe, expect, it } from 'vitest'

import {
  PENDING_EMAIL_CODE_KEY,
  clearPendingEmailCode,
  readPendingEmailCode,
  writePendingEmailCode,
} from '@/client/state/localStorage/pendingEmailCode'
import { USER_SCOPED_KEY_PREFIXES } from '@/client/state/localStorage/userScopedStorage'

const SENT_AT = Date.parse('2026-12-13T08:00:00Z')
const MINUTE = 60 * 1000

afterEach(() => window.localStorage.clear())

describe('pending email code', () => {
  it('reads back the address and send time while the code is alive', () => {
    writePendingEmailCode('dana@example.com', SENT_AT)
    expect(readPendingEmailCode(SENT_AT + 9 * MINUTE)).toEqual({
      email: 'dana@example.com',
      sentAt: SENT_AT,
    })
  })

  it('forgets it once the code has expired', () => {
    writePendingEmailCode('dana@example.com', SENT_AT)
    expect(readPendingEmailCode(SENT_AT + 10 * MINUTE)).toBeNull()
    expect(window.localStorage.getItem(PENDING_EMAIL_CODE_KEY)).toBeNull()
  })

  it('is gone after a successful sign-in clears it', () => {
    writePendingEmailCode('dana@example.com', SENT_AT)
    clearPendingEmailCode()
    expect(readPendingEmailCode(SENT_AT)).toBeNull()
  })

  it('ignores junk', () => {
    window.localStorage.setItem(PENDING_EMAIL_CODE_KEY, '{"email":5}')
    expect(readPendingEmailCode(SENT_AT)).toBeNull()
    window.localStorage.setItem(PENDING_EMAIL_CODE_KEY, 'not json')
    expect(readPendingEmailCode(SENT_AT)).toBeNull()
  })

  it('is wiped by another student’s sign-in (a per-student key)', () => {
    expect(
      USER_SCOPED_KEY_PREFIXES.some((prefix) => PENDING_EMAIL_CODE_KEY.startsWith(prefix)),
    ).toBe(true)
  })
})
