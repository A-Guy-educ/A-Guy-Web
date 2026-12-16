/**
 * Whether a scroll container still has content below its fold. Touch screens
 * hide the scrollbar until a scroll starts, so the course picker uses this to
 * show its own "more below" cue.
 *
 * @fileType hook
 * @domain frontend
 */
import { useEffect, useState, type RefObject } from 'react'

/** Pixels from the bottom that already count as "at the end". */
const END_SLACK_PX = 8

export function useMoreBelow(ref: RefObject<HTMLElement | null>): boolean {
  const [moreBelow, setMoreBelow] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () =>
      setMoreBelow(el.scrollHeight - el.scrollTop - el.clientHeight > END_SLACK_PX)
    update()
    el.addEventListener('scroll', update, { passive: true })
    // The card's height follows the viewport (dvh), and fonts can reflow the list.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(el)
    if (el.firstElementChild) observer?.observe(el.firstElementChild)
    return () => {
      el.removeEventListener('scroll', update)
      observer?.disconnect()
    }
  }, [ref])

  return moreBelow
}
