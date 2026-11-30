/**
 * Group assignment for the try-first-exercise split test: 50/50 for a new
 * browser, nothing assigned while a group is forced, and the forced group
 * winning over whatever a browser carries.
 */

import { describe, expect, it } from 'vitest'

import {
  assignTryFirstExerciseGroup,
  parseGuestExperiments,
  resolveTryFirstExerciseGroup,
} from '@/infra/analytics/try-first-exercise'

describe('assignTryFirstExerciseGroup', () => {
  it('splits new browsers evenly between try and popup', () => {
    expect(assignTryFirstExerciseGroup(null, () => 0)).toBe('try')
    expect(assignTryFirstExerciseGroup(null, () => 0.4999)).toBe('try')
    expect(assignTryFirstExerciseGroup(null, () => 0.5)).toBe('popup')
    expect(assignTryFirstExerciseGroup(null, () => 0.9999)).toBe('popup')
  })

  it('assigns nothing while a group is forced — those browsers are not in the test', () => {
    expect(assignTryFirstExerciseGroup('try', () => 0.9)).toBeNull()
    expect(assignTryFirstExerciseGroup('popup', () => 0.1)).toBeNull()
  })

  it('runs the split by default', () => {
    expect(['try', 'popup']).toContain(assignTryFirstExerciseGroup())
  })
})

describe('resolveTryFirstExerciseGroup', () => {
  it('follows the browser’s stored group', () => {
    expect(resolveTryFirstExerciseGroup('try', null)).toBe('try')
    expect(resolveTryFirstExerciseGroup('popup', null)).toBe('popup')
  })

  it('leaves browsers without a valid group out of the test', () => {
    expect(resolveTryFirstExerciseGroup(null, null)).toBeNull()
    expect(resolveTryFirstExerciseGroup(undefined, null)).toBeNull()
    expect(resolveTryFirstExerciseGroup('TRY', null)).toBeNull()
  })

  it('sends everyone to the forced group, grouped or not', () => {
    expect(resolveTryFirstExerciseGroup('popup', 'try')).toBe('try')
    expect(resolveTryFirstExerciseGroup(null, 'popup')).toBe('popup')
  })
})

describe('parseGuestExperiments', () => {
  it('keeps a valid group and drops anything else', () => {
    expect(parseGuestExperiments({ tryFirstExercise: 'try' })).toEqual({ tryFirstExercise: 'try' })
    expect(parseGuestExperiments({ tryFirstExercise: 'popup', extra: 1 })).toEqual({
      tryFirstExercise: 'popup',
    })
    expect(parseGuestExperiments({ tryFirstExercise: 'other' })).toBeNull()
    expect(parseGuestExperiments('try')).toBeNull()
    expect(parseGuestExperiments(undefined)).toBeNull()
  })
})
