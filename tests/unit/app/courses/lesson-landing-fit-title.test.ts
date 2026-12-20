/**
 * The compact lesson intro's title fits one line: its font size is scaled from
 * one measurement to the width it has, within the bounds.
 */

import { describe, expect, it } from 'vitest'

import { fitFontSize } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/LessonLanding/useFitOneLine'

const BOUNDS = { min: 14, max: 30 }

describe('fitFontSize', () => {
  it('shrinks a title that is too wide until it fits, with a pixel to spare', () => {
    expect(fitFontSize({ current: 30, textWidth: 400, boxWidth: 301, ...BOUNDS })).toBe(22)
  })

  it('grows a title back when its box widens', () => {
    expect(fitFontSize({ current: 14, textWidth: 200, boxWidth: 401, ...BOUNDS })).toBe(28)
  })

  it('never goes above the largest size', () => {
    expect(fitFontSize({ current: 30, textWidth: 100, boxWidth: 600, ...BOUNDS })).toBe(30)
  })

  it('never goes below the smallest size (CSS cuts the rest)', () => {
    expect(fitFontSize({ current: 30, textWidth: 2000, boxWidth: 300, ...BOUNDS })).toBe(14)
  })

  it('keeps the CSS size when nothing was measured', () => {
    expect(fitFontSize({ current: 30, textWidth: 0, boxWidth: 0, ...BOUNDS })).toBeNull()
    expect(
      fitFontSize({ current: Number.NaN, textWidth: 200, boxWidth: 300, ...BOUNDS }),
    ).toBeNull()
  })
})
