import { describe, expect, it } from 'vitest'

import { pickRecommendedTiming, recommendedTimingOf } from '@/server/constants/recommended-timing'

describe('pickRecommendedTiming', () => {
  it('returns the stored month and week', () => {
    expect(
      pickRecommendedTiming({ recommendedTiming: { month: '12', week: '4', weekIndex: 16 } }),
    ).toEqual({ month: '12', week: '4' })
  })

  it('is undefined when the lesson has no plan slot', () => {
    expect(pickRecommendedTiming({})).toBeUndefined()
    expect(pickRecommendedTiming({ recommendedTiming: null })).toBeUndefined()
    expect(
      pickRecommendedTiming({ recommendedTiming: { month: null, week: null } }),
    ).toBeUndefined()
  })

  it('is undefined when only half is set or a value is unknown', () => {
    expect(pickRecommendedTiming({ recommendedTiming: { month: '12' } })).toBeUndefined()
    expect(pickRecommendedTiming({ recommendedTiming: { week: '2' } })).toBeUndefined()
    expect(pickRecommendedTiming({ recommendedTiming: { month: '7', week: '1' } })).toBeUndefined()
    expect(pickRecommendedTiming({ recommendedTiming: { month: '9', week: '5' } })).toBeUndefined()
    expect(pickRecommendedTiming({ recommendedTiming: { month: 9, week: 1 } })).toBeUndefined()
  })
})

describe('recommendedTimingOf', () => {
  it.each([
    [1, '1'],
    [7, '1'],
    [8, '2'],
    [14, '2'],
    [15, '3'],
    [21, '3'],
    [22, '4'],
    [28, '4'],
    [31, '4'],
  ])('puts day %i of the month in week %s', (day, week) => {
    expect(recommendedTimingOf(new Date(2026, 11, day))).toEqual({ month: '12', week })
  })

  it('covers September through June', () => {
    expect(recommendedTimingOf(new Date(2026, 8, 1))?.month).toBe('9')
    expect(recommendedTimingOf(new Date(2027, 0, 10))?.month).toBe('1')
    expect(recommendedTimingOf(new Date(2027, 5, 30))).toEqual({ month: '6', week: '4' })
  })

  it('is null in July and August', () => {
    expect(recommendedTimingOf(new Date(2027, 6, 15))).toBeNull()
    expect(recommendedTimingOf(new Date(2027, 7, 31))).toBeNull()
  })
})
