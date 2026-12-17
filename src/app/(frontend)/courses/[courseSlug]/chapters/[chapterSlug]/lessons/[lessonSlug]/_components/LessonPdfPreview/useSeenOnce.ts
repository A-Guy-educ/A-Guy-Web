'use client'

import { type RefObject, useEffect, useRef } from 'react'

/** Share of the element that must be on screen to count as seen. */
const SEEN_THRESHOLD = 0.25

/**
 * Calls `onSeen` the first time the element is actually on screen, once per
 * mount (page load). Browsers without IntersectionObserver never report it.
 */
export function useSeenOnce(ref: RefObject<HTMLElement | null>, onSeen: () => void): void {
  const onSeenRef = useRef(onSeen)
  useEffect(() => {
    onSeenRef.current = onSeen
  })

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        onSeenRef.current()
      },
      { threshold: SEEN_THRESHOLD },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
}
