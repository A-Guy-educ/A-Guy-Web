import { describe, expect, it } from 'vitest'

import { invalidProfileFields, isJoinProfile } from '@/app/(frontend)/join/_lib/join-profile'

const PROFILE = { firstName: 'נועה', lastName: 'כהן', phone: '050-123-4567' }

describe('invalidProfileFields', () => {
  it('accepts a complete profile with a formatted mobile number', () => {
    expect(invalidProfileFields(PROFILE)).toEqual([])
  })

  it.each([
    [{ ...PROFILE, firstName: ' ' }, ['firstName']],
    [{ ...PROFILE, lastName: '' }, ['lastName']],
    [{ ...PROFILE, phone: '03-1234567' }, ['phone']],
    [{ ...PROFILE, phone: '050123' }, ['phone']],
    [{ firstName: '', lastName: '', phone: '' }, ['firstName', 'lastName', 'phone']],
  ])('flags every field to fix, in form order %#', (profile, fields) => {
    expect(invalidProfileFields(profile)).toEqual(fields)
  })
})

describe('isJoinProfile', () => {
  it('accepts a stored profile and rejects anything else', () => {
    expect(isJoinProfile(PROFILE)).toBe(true)
    expect(isJoinProfile({ firstName: 'נועה', lastName: 'כהן' })).toBe(false)
    expect(isJoinProfile(null)).toBe(false)
    expect(isJoinProfile('profile')).toBe(false)
  })
})
