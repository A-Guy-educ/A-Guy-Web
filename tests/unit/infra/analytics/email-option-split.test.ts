/**
 * Group assignment for the email-option split test: 50/50 for a new browser
 * only while email login is on, nothing while a group is forced, the forced
 * group winning, the lesson link for the `email` group only, and /login hiding
 * email from the `google` group alone.
 */

import { describe, expect, it } from 'vitest'

import {
  assignEmailOptionGroup,
  resolveEmailOptionGroup,
  showsLessonEmailOption,
  showsLoginEmailOption,
} from '@/infra/analytics/email-option-split'

describe('assignEmailOptionGroup', () => {
  it('splits new browsers evenly between email and google', () => {
    expect(assignEmailOptionGroup(true, null, () => 0)).toBe('email')
    expect(assignEmailOptionGroup(true, null, () => 0.4999)).toBe('email')
    expect(assignEmailOptionGroup(true, null, () => 0.5)).toBe('google')
    expect(assignEmailOptionGroup(true, null, () => 0.9999)).toBe('google')
  })

  it('puts nobody in the test while email login is off', () => {
    expect(assignEmailOptionGroup(false, null, () => 0)).toBeNull()
    expect(assignEmailOptionGroup(false, null, () => 0.9)).toBeNull()
  })

  it('assigns nothing while a group is forced — those browsers are not in the test', () => {
    expect(assignEmailOptionGroup(true, 'email', () => 0.9)).toBeNull()
    expect(assignEmailOptionGroup(true, 'google', () => 0.1)).toBeNull()
  })

  it('runs the split by default when email login is on', () => {
    expect(['email', 'google']).toContain(assignEmailOptionGroup(true))
  })
})

describe('resolveEmailOptionGroup', () => {
  it('follows the browser’s own group', () => {
    expect(resolveEmailOptionGroup('email', null)).toBe('email')
    expect(resolveEmailOptionGroup('google', null)).toBe('google')
  })

  it('is null for a browser outside the test or a junk value', () => {
    expect(resolveEmailOptionGroup(null, null)).toBeNull()
    expect(resolveEmailOptionGroup(undefined, null)).toBeNull()
    expect(resolveEmailOptionGroup('EMAIL', null)).toBeNull()
  })

  it('lets a forced group win', () => {
    expect(resolveEmailOptionGroup('google', 'email')).toBe('email')
    expect(resolveEmailOptionGroup(null, 'google')).toBe('google')
  })
})

describe('showsLessonEmailOption', () => {
  it('shows the link to guests in the email group only', () => {
    expect(showsLessonEmailOption(false, true, 'email', null)).toBe(true)
    expect(showsLessonEmailOption(false, true, 'google', null)).toBe(false)
    expect(showsLessonEmailOption(false, true, null, null)).toBe(false)
  })

  it('never for signed-in students or while email login is off', () => {
    expect(showsLessonEmailOption(true, true, 'email', null)).toBe(false)
    expect(showsLessonEmailOption(false, false, 'email', null)).toBe(false)
  })
})

describe('showsLoginEmailOption', () => {
  it('hides email on /login from the google group only', () => {
    expect(showsLoginEmailOption(true, 'google', null)).toBe(false)
    expect(showsLoginEmailOption(true, 'email', null)).toBe(true)
    expect(showsLoginEmailOption(true, null, null)).toBe(true)
  })

  it('never while email login is off', () => {
    expect(showsLoginEmailOption(false, 'email', null)).toBe(false)
    expect(showsLoginEmailOption(false, null, null)).toBe(false)
  })
})
