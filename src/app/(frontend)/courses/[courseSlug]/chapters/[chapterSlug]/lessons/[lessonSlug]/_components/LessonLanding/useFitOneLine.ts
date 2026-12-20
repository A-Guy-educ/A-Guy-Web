'use client'

import { type RefObject, useLayoutEffect, useState } from 'react'

export interface FitBounds {
  /** Smallest font size, px; text still too wide below it is cut by the caller's CSS. */
  min: number
  /** Largest font size, px. */
  max: number
}

interface FitMeasure extends FitBounds {
  /** The text's font size when measured, px. */
  current: number
  /** The text's width at `current`. */
  textWidth: number
  /** The width the text has to fit in. */
  boxWidth: number
}

/**
 * The font size that makes text fill its box on one line. Text width grows in
 * step with font size, so one measurement is enough; a pixel of the box is
 * left over for rounding. Null when nothing was measured (no layout yet).
 */
export function fitFontSize({ current, textWidth, boxWidth, min, max }: FitMeasure): number | null {
  if (!(current > 0 && textWidth > 0 && boxWidth > 1)) return null
  return Math.min(max, Math.max(min, Math.floor((current * (boxWidth - 1)) / textWidth)))
}

/**
 * Font size (px) that keeps `textRef`'s text on one line across `boxRef`,
 * refit when the box's width changes or the web fonts finish loading. Null
 * until the browser has measured it, so the caller's own size applies on the
 * server render.
 */
export function useFitOneLine(
  boxRef: RefObject<HTMLElement | null>,
  textRef: RefObject<HTMLElement | null>,
  text: string,
  { min, max }: FitBounds,
): number | null {
  const [fontSize, setFontSize] = useState<number | null>(null)

  useLayoutEffect(() => {
    const box = boxRef.current
    const span = textRef.current
    if (!box || !span) return

    let fittedWidth = -1
    const fit = () => {
      fittedWidth = box.clientWidth
      const next = fitFontSize({
        current: parseFloat(getComputedStyle(span).fontSize),
        textWidth: span.getBoundingClientRect().width,
        boxWidth: fittedWidth,
        min,
        max,
      })
      if (next !== null) setFontSize(next)
    }
    fit()

    let active = true
    document.fonts?.ready.then(() => active && fit())
    // Width only: a new font size changes the box's height, which must not refit.
    const observer =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(() => box.clientWidth !== fittedWidth && fit())
    observer?.observe(box)
    return () => {
      active = false
      observer?.disconnect()
    }
  }, [boxRef, textRef, text, min, max])

  return fontSize
}
