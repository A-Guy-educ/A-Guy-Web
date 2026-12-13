/**
 * Group assignment for the lesson Start button split test: 50/50 for a new
 * browser, nothing assigned while a group is forced, the forced group winning
 * over whatever a browser carries, and the Google start for guests in the
 * `signin` group only.
 */

import { describe, expect, it } from 'vitest'

import {
  assignStartButtonGroup,
  resolveStartButtonGroup,
  startsWithGoogleSignIn,
} from '@/infra/analytics/start-button-split'

describe('assignStartButtonGroup', () => {
  it('splits new browsers evenly between signin and popup', () => {
    expect(assignStartButtonGroup(null, () => 0)).toBe('signin')
    expect(assignStartButtonGroup(null, () => 0.4999)).toBe('signin')
    expect(assignStartButtonGroup(null, () => 0.5)).toBe('popup')
    expect(assignStartButtonGroup(null, () => 0.9999)).toBe('popup')
  })

  it('assigns nothing while a group is forced — those browsers are not in the test', () => {
    expect(assignStartButtonGroup('signin', () => 0.9)).toBeNull()
    expect(assignStartButtonGroup('popup', () => 0.1)).toBeNull()
  })

  it('no longer assigns new browsers — the test ended on signin', () => {
    expect(assignStartButtonGroup()).toBeNull()
  })
})

describe('ended test', () => {
  it('gives every guest the Google start, whatever group the browser carries', () => {
    expect(resolveStartButtonGroup('popup')).toBe('signin')
    expect(resolveStartButtonGroup(null)).toBe('signin')
    expect(startsWithGoogleSignIn(false, 'popup')).toBe(true)
    expect(startsWithGoogleSignIn(false, null)).toBe(true)
  })

  it('never for signed-in students', () => {
    expect(startsWithGoogleSignIn(true, null)).toBe(false)
  })
})

describe('resolveStartButtonGroup', () => {
  it('follows the browser’s stored group', () => {
    expect(resolveStartButtonGroup('signin', null)).toBe('signin')
    expect(resolveStartButtonGroup('popup', null)).toBe('popup')
  })

  it('leaves browsers without a valid group out of the test', () => {
    expect(resolveStartButtonGroup(null, null)).toBeNull()
    expect(resolveStartButtonGroup(undefined, null)).toBeNull()
    expect(resolveStartButtonGroup('SIGNIN', null)).toBeNull()
  })

  it('sends everyone to the forced group, grouped or not', () => {
    expect(resolveStartButtonGroup('popup', 'signin')).toBe('signin')
    expect(resolveStartButtonGroup(null, 'popup')).toBe('popup')
  })
})

describe('startsWithGoogleSignIn', () => {
  it('is the Google start for a guest in the signin group', () => {
    expect(startsWithGoogleSignIn(false, 'signin', null)).toBe(true)
  })

  it('keeps the popup for guests in the popup group or out of the test', () => {
    expect(startsWithGoogleSignIn(false, 'popup', null)).toBe(false)
    expect(startsWithGoogleSignIn(false, null, null)).toBe(false)
    expect(startsWithGoogleSignIn(false, 'signin', 'popup')).toBe(false)
  })

  it('never changes Start for a signed-in student', () => {
    expect(startsWithGoogleSignIn(true, 'signin', null)).toBe(false)
    expect(startsWithGoogleSignIn(true, 'popup', 'signin')).toBe(false)
  })
})
