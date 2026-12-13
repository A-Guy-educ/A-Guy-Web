import { describe, expect, it } from 'vitest'

import { nameFromEmail } from '@/server/services/email-login/name-from-email'

describe('nameFromEmail', () => {
  it.each([
    ['dana.cohen@gmail.com', 'Dana Cohen'],
    ['dana_cohen92@gmail.com', 'Dana Cohen'],
    ['dana-cohen@walla.co.il', 'Dana Cohen'],
    ['yossi+school@gmail.com', 'Yossi'],
    ['kotz96@gmail.com', 'Kotz'],
  ])('%s → %s', (email, name) => {
    expect(nameFromEmail(email)).toBe(name)
  })

  it('falls back to the raw local part when nothing name-like is left', () => {
    expect(nameFromEmail('0501234567@gmail.com')).toBe('0501234567')
  })
})
