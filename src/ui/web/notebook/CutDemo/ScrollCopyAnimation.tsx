'use client'

/**
 * Copying from the Scroll tab, acted out: the pointer goes to the round copy
 * button by an exercise (as `CopyBlockButton` draws it), its name shows above
 * it as in the real tooltip, and the pointer clicks it.
 */

import { useAnimate, useReducedMotion } from 'framer-motion'
import { Copy } from 'lucide-react'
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

const TOOLTIP_GAP = 6
/** Keeps the tooltip off the stage's edges. */
const EDGE = 8

function Section({ label }: { label: string }) {
  return (
    <div className="flex items-start gap-content-gap-xs">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 font-sans text-body-sm font-extrabold text-primary">
        {label}
      </span>
      <div className="flex-1 space-y-1.5 pt-1.5">
        <div className="h-2 w-full rounded-full bg-muted-foreground/30" />
        <div className="h-2 w-3/4 rounded-full bg-muted-foreground/30" />
      </div>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-elevation-1">
        <Copy className="h-3.5 w-3.5" />
      </span>
    </div>
  )
}

export function ScrollCopyAnimation() {
  const t = useTranslations('courses.lessonNotebook')
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const still = useReducedMotion() ?? false

  useEffect(
    () =>
      runDemoLoop(still, async ({ pace }) => {
        const width = scope.current.clientWidth
        const button = boxIn(scope, 'copy')
        const tip = boxIn(scope, 'tooltip')
        const at = centreOf(button)
        const tipLeft = Math.min(width - tip.width - EDGE, Math.max(EDGE, at.x - tip.width / 2))

        await Promise.all([
          animate(demoTarget('copy-hover'), { opacity: 0 }, { duration: 0 }),
          animate(
            demoTarget('tooltip'),
            { left: tipLeft, top: button.top - tip.height - TOOLTIP_GAP, opacity: 0 },
            { duration: 0 },
          ),
          pointTo(animate, { x: width / 2, y: button.bottom + 48 }, 0, 0),
        ])
        await pointTo(animate, { x: width / 2, y: button.bottom + 40 }, pace(0.3))
        await pointTo(animate, at, pace(0.8))
        await Promise.all([
          animate(demoTarget('copy-hover'), { opacity: 1 }, { duration: pace(0.15) }),
          animate(demoTarget('tooltip'), { opacity: 1 }, { duration: pace(0.2) }),
        ])
        if (still) return

        await wait(0.6)
        await clickAt(animate, at)
        await wait(0.8)
        await Promise.all(
          [demoTarget('copy-hover'), demoTarget('tooltip'), demoTarget('pointer')].map((target) =>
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
      className="relative select-none overflow-hidden rounded-2xl border border-border bg-card px-5 pb-6 pt-12"
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="h-3 w-28 rounded-full bg-foreground/60" />
        <span
          data-demo="copy"
          className="relative ms-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-elevation-1"
        >
          <Copy className="h-4 w-4" />
          <span
            data-demo="copy-hover"
            className="absolute inset-0 flex items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0"
          >
            <Copy className="h-4 w-4" />
          </span>
        </span>
      </div>
      <div className="space-y-4">
        <Section label={t('cutDemo.firstSection')} />
        <div className="opacity-50">
          <Section label={t('cutDemo.secondSection')} />
        </div>
      </div>

      <span
        data-demo="tooltip"
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-30 whitespace-nowrap rounded-md border border-border bg-popover px-3 py-1.5 font-sans text-body-xs text-popover-foreground opacity-0 shadow-elevation-3"
      >
        {t('copyToNotebook')}
      </span>
      <DemoPointer />
    </div>
  )
}
