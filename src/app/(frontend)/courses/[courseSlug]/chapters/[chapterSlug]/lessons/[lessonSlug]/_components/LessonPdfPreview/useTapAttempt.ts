'use client'

import { type RefObject, useEffect, useRef } from 'react'

import type { PdfPreviewTapGesture } from '@/infra/analytics/pdf-preview-split'

/** A touch held still this long counts as an iPhone long-press, which fires no `contextmenu`. */
export const HOLD_MS = 500
/** How far (px) a held touch may drift and still be a hold rather than a swipe. */
const HOLD_SLOP_PX = 10

/**
 * Calls `onTap` the first time the visitor tries to use the element, once per
 * mount (page load): a tap or click, a right-click or Android long-press
 * (`contextmenu`), or a touch held still for `HOLD_MS`. A swipe that scrolls
 * the page fires none of these. Listens only — what the browser does with the
 * gesture is unchanged.
 */
export function useTapAttempt(
  ref: RefObject<HTMLElement | null>,
  onTap: (gesture: PdfPreviewTapGesture) => void,
): void {
  const onTapRef = useRef(onTap)
  useEffect(() => {
    onTapRef.current = onTap
  })

  useEffect(() => {
    const element = ref.current
    if (!element) return

    let tapped = false
    let holdTimer: ReturnType<typeof setTimeout> | undefined
    let holdStart: { x: number; y: number } | null = null

    const cancelHold = () => {
      clearTimeout(holdTimer)
      holdTimer = undefined
      holdStart = null
    }
    const record = (gesture: PdfPreviewTapGesture) => {
      cancelHold()
      if (tapped) return
      tapped = true
      onTapRef.current(gesture)
    }

    const onClick = () => record('click')
    const onContextMenu = () => record('contextmenu')
    const onTouchStart = (event: TouchEvent) => {
      cancelHold()
      const touch = event.touches[0]
      if (tapped || event.touches.length !== 1 || !touch) return
      holdStart = { x: touch.clientX, y: touch.clientY }
      holdTimer = setTimeout(() => record('hold'), HOLD_MS)
    }
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0]
      if (!holdStart || !touch) return
      const drift = Math.hypot(touch.clientX - holdStart.x, touch.clientY - holdStart.y)
      if (event.touches.length !== 1 || drift > HOLD_SLOP_PX) cancelHold()
    }

    element.addEventListener('click', onClick)
    element.addEventListener('contextmenu', onContextMenu)
    element.addEventListener('touchstart', onTouchStart, { passive: true })
    element.addEventListener('touchmove', onTouchMove, { passive: true })
    element.addEventListener('touchend', cancelHold)
    element.addEventListener('touchcancel', cancelHold)
    return () => {
      cancelHold()
      element.removeEventListener('click', onClick)
      element.removeEventListener('contextmenu', onContextMenu)
      element.removeEventListener('touchstart', onTouchStart)
      element.removeEventListener('touchmove', onTouchMove)
      element.removeEventListener('touchend', cancelHold)
      element.removeEventListener('touchcancel', cancelHold)
    }
  }, [ref])
}
