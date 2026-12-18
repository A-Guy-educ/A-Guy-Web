'use client'

import { useRef } from 'react'

import { LessonLandingStart, type LessonLandingStartProps } from './LessonLandingStart'
import { type FitBounds, useFitOneLine } from './useFitOneLine'

/** The title's font size range, px: text-body-sm up to text-display-sm. */
const TITLE_FIT: FitBounds = { min: 14, max: 30 }
/** Rough width of a character, in em — sizes the title until the browser measures it. */
const CHAR_WIDTH_EM = 0.55

export interface LessonLandingHeroCompactProps extends LessonLandingStartProps {
  title: string
}

/**
 * PDF-preview test, `page1` group: the lesson intro cut down to its title and
 * Start, so page 1 of the worksheet sits right under it. The title stays on one
 * line, its font shrinking to fit.
 */
export function LessonLandingHeroCompact({ title, ...start }: LessonLandingHeroCompactProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const textRef = useRef<HTMLSpanElement>(null)
  const fontSize = useFitOneLine(titleRef, textRef, title, TITLE_FIT)
  const estimate = `clamp(${TITLE_FIT.min}px, calc(100cqi / ${Math.max(1, title.length * CHAR_WIDTH_EM)}), ${TITLE_FIT.max}px)`

  return (
    <section
      aria-labelledby="lesson-title"
      className="flex flex-col gap-content-gap-sm rounded-2xl border border-border bg-card p-card-padding-sm shadow-card [container-type:inline-size] sm:flex-row sm:items-center sm:gap-content-gap-lg sm:p-card-padding"
    >
      <h1
        ref={titleRef}
        id="lesson-title"
        title={title}
        className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap font-semibold leading-tight text-foreground sm:flex-1"
        style={{ fontSize: fontSize === null ? estimate : `${fontSize}px` }}
      >
        <span ref={textRef}>{title}</span>
      </h1>
      <LessonLandingStart {...start} />
    </section>
  )
}
