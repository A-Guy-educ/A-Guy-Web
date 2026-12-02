/**
 * Group assignment for the try-first-exercise split test: 50/50 for a new
 * browser, nothing assigned while a group is forced, and the forced group
 * winning over whatever a browser carries. The test has ended — forced to
 * `popup` — so by default nobody is assigned and nobody gets the trial.
 */

import { describe, expect, it } from 'vitest'

import {
  TRY_FIRST_EXERCISE_FORCED_GROUP,
  assignTryFirstExerciseGroup,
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
})

describe('the ended test', () => {
  it('is forced to popup', () => {
    expect(TRY_FIRST_EXERCISE_FORCED_GROUP).toBe('popup')
  })

  it('assigns and records no new browser', () => {
    expect(assignTryFirstExerciseGroup()).toBeNull()
  })

  it('gives nobody the trial, even a browser grouped into it before', () => {
    expect(resolveTryFirstExerciseGroup('try')).toBe('popup')
    expect(resolveTryFirstExerciseGroup(null)).toBe('popup')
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
