'use client'

/**
 * Cutting from a PDF, acted out: the pointer drags a selection over one
 * exercise of a page, the cut pill pops up under it (the same buttons as
 * `CutSelection`), and the pointer clicks "copy to notebook".
 */

import { useAnimate, useReducedMotion } from 'framer-motion'
import { FileText, MessageCircle, NotebookPen, X } from 'lucide-react'
import { useEffect } from 'react'

import { useTranslations } from '@/ui/web/providers/I18n'
import {
  DemoPointer,
  boxIn,
  centreOf,
  clickAt,
  demoTarget,
  pointTo,
  runDemoLoop,
  wait,
} from './DemoPointer'

const SELECTION_PAD = 6
const PILL_GAP = 8

function FaintQuestion() {
  return (
    <div className="space-y-1.5 opacity-50">
      <div className="h-2 w-24 rounded-full bg-muted-foreground/30" />
      <div className="h-1.5 w-11/12 rounded-full bg-muted-foreground/20" />
      <div className="h-1.5 w-2/3 rounded-full bg-muted-foreground/20" />
    </div>
  )
}

/** A square pyramid with its height, standing in for the exercise's sketch. */
function PyramidSketch() {
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden className="h-16 w-16 shrink-0">
      <g className="stroke-muted-foreground" strokeWidth={2} strokeDasharray="4 3">
        <line x1="28" y1="62" x2="84" y2="62" />
        <line x1="14" y1="80" x2="28" y2="62" />
        <line x1="49" y1="14" x2="28" y2="62" />
      </g>
      <line
        x1="49"
        y1="14"
        x2="49"
        y2="71"
        className="stroke-primary"
        strokeWidth={2.4}
        strokeDasharray="4 3"
      />
      <g
        className="stroke-foreground"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points="49,14 14,80 68,80" />
        <line x1="49" y1="14" x2="84" y2="62" />
        <line x1="68" y1="80" x2="84" y2="62" />
      </g>
    </svg>
  )
}

export function MediaCutAnimation() {
  const t = useTranslations('courses.lessonNotebook')
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const still = useReducedMotion() ?? false

  useEffect(
    () =>
      runDemoLoop(still, async ({ pace }) => {
        const rtl = getComputedStyle(scope.current).direction === 'rtl'
        const exercise = boxIn(scope, 'exercise')
        // The drag starts where the exercise's text starts.
        const startX = rtl ? exercise.right + SELECTION_PAD : exercise.left - SELECTION_PAD
        const endX = rtl ? exercise.left - SELECTION_PAD : exercise.right + SELECTION_PAD
        const top = exercise.top - SELECTION_PAD
        const bottom = exercise.bottom + SELECTION_PAD

        await Promise.all([
          animate(
            demoTarget('selection'),
            { left: startX, top, width: 0, height: 0, opacity: 0 },
            { duration: 0 },
          ),
          animate(
            demoTarget('pill'),
            { top: bottom + PILL_GAP, opacity: 0, scale: 0.9 },
            { duration: 0 },
          ),
          pointTo(animate, { x: startX, y: top + 24 }, 0, 0),
        ])
        await pointTo(animate, { x: startX, y: top }, pace(0.5))
        await Promise.all([
          animate(
            demoTarget('selection'),
            {
              opacity: 1,
              left: Math.min(startX, endX),
              width: Math.abs(endX - startX),
              height: bottom - top,
            },
            { duration: pace(1), ease: 'easeOut' },
          ),
          pointTo(animate, { x: endX, y: bottom }, pace(1)),
        ])
        await animate(demoTarget('pill'), { opacity: 1, scale: 1 }, { duration: pace(0.25) })
        const copy = centreOf(boxIn(scope, 'pill-copy'))
        await pointTo(animate, copy, pace(0.6))
        if (still) return

        await clickAt(animate, copy)
        await wait(0.7)
        await Promise.all(
          [demoTarget('selection'), demoTarget('pill'), demoTarget('pointer')].map((target) =>
            animate(target, { opacity: 0 }, { duration: 0.3 }),
          ),
        )
        await wait(0.4)
      }),
    [animate, scope, still],
  )

  return (
    <div
      ref={scope}
      className="relative select-none overflow-hidden rounded-2xl border border-border bg-card px-6 pb-6 pt-3"
    >
      <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5 text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <FileText className="h-3.5 w-3.5" />
          <span className="h-1.5 w-20 rounded-full bg-muted-foreground/30" />
        </span>
        <span className="rounded border border-border px-1.5 font-sans text-body-xs">PDF</span>
      </div>
      <FaintQuestion />
      <div
        data-demo="exercise"
        className="my-3.5 flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-3"
      >
        <div className="flex-1 space-y-1.5">
          <div className="mb-2 flex items-center gap-1.5">
            <span className="font-sans text-body-sm font-extrabold text-foreground">2.</span>
            <span className="h-2 w-24 rounded-full bg-foreground/60" />
          </div>
          <div className="h-2 w-full rounded-full bg-muted-foreground/30" />
          <div className="h-2 w-4/5 rounded-full bg-muted-foreground/30" />
          <div className="h-2 w-3/5 rounded-full bg-muted-foreground/30" />
        </div>
        <PyramidSketch />
      </div>
      <FaintQuestion />

      <div
        data-demo="selection"
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-20 rounded-lg border-2 border-dashed border-primary bg-primary/10 opacity-0"
      />
      <div
        data-demo="pill"
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 z-30 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border border-border bg-card p-1 font-sans opacity-0 shadow-elevation-3"
      >
        <span
          data-demo="pill-copy"
          className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-body-xs text-primary-foreground"
        >
          <NotebookPen className="h-3.5 w-3.5" />
          {t('copyToNotebook')}
        </span>
        <span className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-body-xs text-foreground">
          <MessageCircle className="h-3.5 w-3.5" />
          {t('sendToChat')}
        </span>
        <span className="p-1.5 text-muted-foreground">
          <X className="h-3.5 w-3.5" />
        </span>
      </div>
      <DemoPointer />
    </div>
  )
}
