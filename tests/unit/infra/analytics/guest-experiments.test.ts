/**
 * The `experiments` object on a guest-sessions doc: one key per split test the
 * browser is in, each validated on its own so a bad group never drops a good
 * one.
 */

import { describe, expect, it } from 'vitest'

import { buildGuestExperiments, parseGuestExperiments } from '@/infra/analytics/guest-experiments'

describe('buildGuestExperiments', () => {
  it('keeps only the tests the browser is in', () => {
    expect(buildGuestExperiments({ tryFirstExercise: null, startButton: 'signin' })).toEqual({
      startButton: 'signin',
    })
    expect(buildGuestExperiments({ tryFirstExercise: 'try', startButton: 'popup' })).toEqual({
      tryFirstExercise: 'try',
      startButton: 'popup',
    })
  })

  it('is null for a browser in no test', () => {
    expect(buildGuestExperiments({ tryFirstExercise: null, startButton: null })).toBeNull()
  })
})

describe('parseGuestExperiments', () => {
  it('reads both experiment keys', () => {
    expect(parseGuestExperiments({ tryFirstExercise: 'popup', startButton: 'signin' })).toEqual({
      tryFirstExercise: 'popup',
      startButton: 'signin',
    })
    expect(parseGuestExperiments({ startButton: 'popup' })).toEqual({ startButton: 'popup' })
    expect(parseGuestExperiments({ tryFirstExercise: 'try' })).toEqual({ tryFirstExercise: 'try' })
  })

  it('drops an invalid group without losing the valid one', () => {
    expect(parseGuestExperiments({ tryFirstExercise: 'other', startButton: 'signin' })).toEqual({
      startButton: 'signin',
    })
    expect(parseGuestExperiments({ startButton: 'try', extra: 1 })).toBeNull()
  })

  it('is null when absent or malformed', () => {
    expect(parseGuestExperiments('signin')).toBeNull()
    expect(parseGuestExperiments(undefined)).toBeNull()
    expect(parseGuestExperiments(null)).toBeNull()
    expect(parseGuestExperiments({})).toBeNull()
  })
})
