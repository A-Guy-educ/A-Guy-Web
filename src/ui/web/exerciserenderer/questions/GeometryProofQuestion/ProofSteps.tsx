'use client'

import { Undo2 } from 'lucide-react'
import { formatFactHe } from '@/lib/geometry-engine/format-he'
import type { ProofStep } from '@/lib/geometry-engine/proof-problem'
import { Button } from '@/ui/web/components/button'
import { geometryLinkTint } from '../../graphics/geometryHighlights'
import { reasonText, type Translate } from './proofText'

interface ProofStepsProps {
  steps: readonly ProofStep[]
  /** The row whose parts the drawing lights up. */
  linkedRow: number | null
  onLinkRow: (row: number | null) => void
  /** Null once the proof is done or locked. */
  onRemoveLast: (() => void) | null
  t: Translate
  locale: string
}

/** The proof so far, as the school two-column table: claim and reason. */
export function ProofSteps({
  steps,
  linkedRow,
  onLinkRow,
  onRemoveLast,
  t,
  locale,
}: ProofStepsProps) {
  return (
    <div
      dir="rtl"
      className="w-full overflow-hidden rounded-xl border border-border/40 bg-background/60 dark:bg-card dark:shadow-card"
    >
      <table className="w-full table-fixed border-collapse" onPointerLeave={() => onLinkRow(null)}>
        <thead>
          <tr>
            <th className="w-[56%] border-b border-border/40 bg-muted/30 p-3 text-start text-body-sm font-bold text-muted-foreground">
              {t('geometryProof.claim')}
            </th>
            <th className="border-b border-s border-border/40 bg-muted/30 p-3 text-start text-body-sm font-bold text-muted-foreground">
              {t('geometryProof.reason')}
            </th>
          </tr>
        </thead>
        <tbody>
          {steps.length === 0 && (
            <tr>
              <td colSpan={2} className="p-3 text-center text-body-sm text-muted-foreground">
                {t('geometryProof.emptyProof')}
              </td>
            </tr>
          )}
          {steps.map((step, row) => (
            <tr
              key={row}
              onPointerEnter={() => onLinkRow(row)}
              onClick={() => onLinkRow(row)}
              data-linked={linkedRow === row || undefined}
              style={linkedRow === row ? { background: geometryLinkTint(0.12) } : undefined}
            >
              <td className="border-t border-border/30 p-3 text-start align-middle">
                <span className="text-body-md" dir="ltr">
                  {formatFactHe(step.claim)}
                </span>
              </td>
              <td className="border-s border-t border-border/30 p-3 text-start align-middle text-body-sm">
                <span className="flex items-center justify-between gap-content-gap-xs">
                  {reasonText(step.reason, t, locale)}
                  {onRemoveLast && row === steps.length - 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        onRemoveLast()
                      }}
                      aria-label={t('geometryProof.removeLastStep')}
                      title={t('geometryProof.removeLastStep')}
                      className="h-8 w-8 shrink-0 text-muted-foreground"
                    >
                      <Undo2 className="h-4 w-4" />
                    </Button>
                  )}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
