'use client'

/**
 * NotebookCutDemo
 *
 * Shows a student, the first time they open lesson material, how to copy an
 * exercise into their notebook: dragging over a PDF or image (`media`), or the
 * round copy buttons of the Scroll worksheet (`scroll`). An animation acts it
 * out above three short steps. "Got it" closes it for this visit; "Don't show
 * again" turns that demo off for this student (see `notebookCutDemo`).
 */

import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'

import {
  isNotebookCutDemoOff,
  turnOffNotebookCutDemo,
  type NotebookCutDemoKind,
} from '@/client/state/localStorage/notebookCutDemo'
import { Button } from '@/ui/web/components/button'
import { useTranslations } from '@/ui/web/providers/I18n'
import { MediaCutAnimation } from './MediaCutAnimation'
import { ScrollCopyAnimation } from './ScrollCopyAnimation'

/** Lets the material paint first, so the demo reads as being about it. */
const OPEN_DELAY_MS = 900

/** Demos closed with "got it" since the page loaded; they stay away until a reload. */
const closedThisVisit = new Set<NotebookCutDemoKind>()

interface NotebookCutDemoProps {
  kind: NotebookCutDemoKind
  /** A finger has to switch cut mode on first, so the media steps say so. */
  touchDevice: boolean
}

export function NotebookCutDemo({ kind, touchDevice }: NotebookCutDemoProps) {
  const t = useTranslations('courses.lessonNotebook.cutDemo')
  const titleId = useId()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (closedThisVisit.has(kind) || isNotebookCutDemoOff(kind)) return
    const id = setTimeout(() => setOpen(true), OPEN_DELAY_MS)
    return () => clearTimeout(id)
  }, [kind])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      closedThisVisit.add(kind)
      setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, kind])

  if (!open) return null

  const close = (forGood: boolean) => {
    closedThisVisit.add(kind)
    if (forGood) turnOffNotebookCutDemo(kind)
    setOpen(false)
  }
  const steps =
    kind === 'media'
      ? [touchDevice ? t('mediaStep1Touch') : t('mediaStep1'), t('mediaStep2'), t('step3')]
      : [t('scrollStep1'), t('scrollStep2'), t('step3')]

  return createPortal(
    <div className="fixed inset-0 z-modal flex items-center justify-center bg-foreground/40 p-card-padding-sm backdrop-blur-sm animate-in fade-in-0">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-full w-full max-w-[460px] overflow-y-auto rounded-3xl border border-border bg-card shadow-elevation-3 animate-in zoom-in-95"
      >
        <div className="border-b border-border bg-muted/50 p-card-padding-sm sm:p-5">
          {kind === 'media' ? <MediaCutAnimation /> : <ScrollCopyAnimation />}
        </div>
        <div className="px-5 pb-6 pt-5 sm:px-6">
          <h2 id={titleId} className="mb-3.5 text-heading-md font-extrabold text-foreground">
            {t('title')}
          </h2>
          <ol className="mb-6 space-y-3">
            {steps.map((step, i) => (
              <li key={step} className="flex items-start gap-3 text-body-sm text-foreground">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-body-xs font-extrabold text-primary">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1 rounded-xl" onClick={() => close(true)}>
              {t('dontShowAgain')}
            </Button>
            {/* A modal moves focus into itself. */}
            <Button autoFocus className="flex-1 rounded-xl" onClick={() => close(false)}>
              {t('gotIt')}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
