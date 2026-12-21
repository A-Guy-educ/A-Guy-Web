'use client'

/**
 * The pretend mouse pointer of the notebook cut demos, and the loop that
 * drives them. Each demo measures its own stage every pass, so the pointer
 * lands on the right spot at any width and in either direction.
 */

import type { AnimationScope, useAnimate } from 'framer-motion'

type Animate = ReturnType<typeof useAnimate>[1]

const POINTER = '[data-demo="pointer"]'
const RIPPLE = '[data-demo="ripple"]'
/** Where the arrow's tip sits inside its 24px box. */
const TIP = { x: 4, y: 2 }
const RIPPLE_SIZE = 28
/** Lets the popup finish opening before the first measurement. */
const START_DELAY_S = 0.35

export interface DemoPoint {
  x: number
  y: number
}

export interface DemoBox {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
}

export const demoTarget = (name: string) => `[data-demo="${name}"]`

/** `name`'s box inside the stage, in the stage's own pixels. */
export function boxIn(scope: AnimationScope<HTMLElement>, name: string): DemoBox {
  const stage = scope.current.getBoundingClientRect()
  const el = scope.current.querySelector(demoTarget(name))
  if (!el) throw new Error(`Cut demo: no ${demoTarget(name)} on the stage`)
  const r = el.getBoundingClientRect()
  const left = r.left - stage.left
  const top = r.top - stage.top
  return {
    left,
    top,
    right: left + r.width,
    bottom: top + r.height,
    width: r.width,
    height: r.height,
  }
}

export const centreOf = (box: DemoBox): DemoPoint => ({
  x: box.left + box.width / 2,
  y: box.top + box.height / 2,
})

export const wait = (seconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, seconds * 1000))

/** Puts the pointer's tip on `to`. Zero duration jumps there. */
export function pointTo(animate: Animate, to: DemoPoint, duration: number, opacity = 1) {
  return animate(
    POINTER,
    { left: to.x - TIP.x, top: to.y - TIP.y, opacity },
    { duration, ease: 'easeInOut' },
  )
}

/** A press of the pointer, with a ring spreading from `at`. */
export async function clickAt(animate: Animate, at: DemoPoint) {
  const half = RIPPLE_SIZE / 2
  // Jump the ring into place first, or it slides over from the last click.
  await animate(RIPPLE, { left: at.x - half, top: at.y - half }, { duration: 0 })
  animate(RIPPLE, { scale: [0.3, 2], opacity: [0.8, 0] }, { duration: 0.45 })
  await animate(POINTER, { scale: [1, 0.78, 1] }, { duration: 0.3 })
}

export interface DemoPass {
  /** A duration, or 0 when motion is reduced. */
  pace: (seconds: number) => number
  /** Reduced motion: lay out the key frame once and keep it. */
  still: boolean
}

/**
 * Plays `pass` again and again until the returned stop function runs. With
 * reduced motion it runs once, at zero duration, and its last frame stays.
 */
export function runDemoLoop(still: boolean, pass: (p: DemoPass) => Promise<void>): () => void {
  let stopped = false
  const pace = (seconds: number) => (still ? 0 : seconds)
  const loop = async () => {
    await wait(START_DELAY_S)
    do {
      if (stopped) return
      await pass({ pace, still })
    } while (!still && !stopped)
  }
  loop().catch(() => {
    // Decorative only: a failed frame (say, the popup closed mid-pass) just
    // ends the animation; the instructions beside it still say it all.
  })
  return () => {
    stopped = true
  }
}

/**
 * The pointer and its click ring. Place last inside a `relative` stage. The
 * ring is light: every click in the demos lands on a primary-coloured button.
 */
export function DemoPointer() {
  return (
    <>
      <span
        data-demo="ripple"
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-30 h-7 w-7 rounded-full border-2 border-primary-foreground bg-primary-foreground/40 opacity-0"
      />
      <svg
        data-demo="pointer"
        aria-hidden
        viewBox="0 0 24 24"
        strokeWidth={1.8}
        className="pointer-events-none absolute left-0 top-0 z-40 h-6 w-6 fill-foreground stroke-background opacity-0 drop-shadow-elevation-3"
      >
        <path d="M4 2l16 10.5-7 1.5-3.5 7L4 2z" />
      </svg>
    </>
  )
}
