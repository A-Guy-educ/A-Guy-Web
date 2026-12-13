/**
 * The `experiments` object on a guest-sessions doc: one key per split test the
 * browser is in, each validated on its own so a bad group never drops a good
 * one.
 */

import { describe, expect, it } from 'vitest'

import { buildGuestExperiments, parseGuestExperiments } from '@/infra/analytics/guest-experiments'

const NONE = { tryFirstExercise: null, startButton: null, emailOption: null }

describe('buildGuestExperiments', () => {
  it('keeps only the tests the browser is in', () => {
    expect(buildGuestExperiments({ ...NONE, startButton: 'signin' })).toEqual({
      startButton: 'signin',
    })
    expect(buildGuestExperiments({ ...NONE, emailOption: 'email' })).toEqual({
      emailOption: 'email',
    })
    expect(
      buildGuestExperiments({
        tryFirstExercise: 'try',
        startButton: 'popup',
        emailOption: 'google',
      }),
    ).toEqual({ tryFirstExercise: 'try', startButton: 'popup', emailOption: 'google' })
  })

  it('is null for a browser in no test', () => {
    expect(buildGuestExperiments(NONE)).toBeNull()
  })
})

describe('parseGuestExperiments', () => {
  it('reads every experiment key', () => {
    expect(
      parseGuestExperiments({
        tryFirstExercise: 'popup',
        startButton: 'signin',
        emailOption: 'email',
      }),
    ).toEqual({ tryFirstExercise: 'popup', startButton: 'signin', emailOption: 'email' })
    expect(parseGuestExperiments({ startButton: 'popup' })).toEqual({ startButton: 'popup' })
    expect(parseGuestExperiments({ tryFirstExercise: 'try' })).toEqual({ tryFirstExercise: 'try' })
    expect(parseGuestExperiments({ emailOption: 'google' })).toEqual({ emailOption: 'google' })
  })

  it('drops an invalid group without losing the valid one', () => {
    expect(parseGuestExperiments({ tryFirstExercise: 'other', startButton: 'signin' })).toEqual({
      startButton: 'signin',
    })
    expect(parseGuestExperiments({ emailOption: 'signin', startButton: 'popup' })).toEqual({
      startButton: 'popup',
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
