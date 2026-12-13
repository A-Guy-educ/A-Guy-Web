import React from 'react'
import { cn } from '@/infra/utils/ui'
import { equationLatexWith, operationLatex } from '@/infra/math/equation/equation_latex'
import type { EquationOperation, EquationState, Letter } from '@/infra/math/equation/equation_types'
import { MathMarkdown } from '@/ui/web/shared/MathMarkdown'
import { ROW_CLASS, TONE_CLASS, type EquationLineTone } from './EquationLine'
import { REWRITE_LABEL_KEYS } from './equationLabels'

/** Left side, `=`, right side, and the move that led to the line on the physical right. */
const GRID =
  'grid grid-cols-[minmax(0,1fr)_1.25rem_minmax(0,1fr)_4.5rem] items-center gap-1 max-w-lg mx-auto'

interface NotebookRowProps {
  left?: React.ReactNode
  right?: React.ReactNode
  /** Spans the left, `=` and right columns, for alternatives joined by "or". */
  joined?: React.ReactNode
  move?: React.ReactNode
  className?: string
}

/** One notebook row. Math stays LTR on Hebrew pages. */
export function NotebookRow({ left, right, joined, move, className }: NotebookRowProps) {
  return (
    <div
      dir="ltr"
      className={cn(GRID, 'min-h-12 text-center text-heading-lg font-normal', className)}
    >
      {joined !== undefined ? (
        <div className="col-span-3 min-w-0">{joined}</div>
      ) : (
        <>
          <div className="min-w-0">{left}</div>
          <span className="text-muted-foreground">=</span>
          <div className="min-w-0">{right}</div>
        </>
      )}
      <div className="min-w-0">{move}</div>
    </div>
  )
}

/** The rule under the left and right sides before the next line. */
export function NotebookRule() {
  return (
    <div dir="ltr" className={cn(GRID, 'my-0.5')} aria-hidden="true">
      <span className="border-b border-border" />
      <span />
      <span className="border-b border-border" />
      <span />
    </div>
  )
}

// `.katex` sets its own color and resets font-weight, so a tone targets it and
// bold has to be part of the LaTeX.
const math = (latex: string, tone?: EquationLineTone, className?: string) => (
  <MathMarkdown
    content={tone ? `$\\boldsymbol{${latex}}$` : `$${latex}$`}
    className={cn(tone && TONE_CLASS[tone], className)}
  />
)

interface StateRowProps {
  state: EquationState
  move?: React.ReactNode
  tone?: EquationLineTone
  /** The unknown's letter, y in the second part of a system. */
  letter?: Letter
  t: (key: string) => string
}

/** A line of the notebook: one equation, or alternatives joined by "or". */
export function StateRow({ state, move, tone, letter, t }: StateRowProps) {
  const className = tone && ROW_CLASS[tone]
  if (state.length === 1) {
    const { left, right } = equationLatexWith(state[0], { letter })
    return (
      <NotebookRow
        left={math(left, tone)}
        right={math(right, tone)}
        move={move}
        className={className}
      />
    )
  }
  const joined = (
    <div className="flex flex-wrap items-center justify-center gap-x-content-gap-sm gap-y-1 text-heading-lg">
      {state.map((eq, index) => {
        const { left, right } = equationLatexWith(eq, { letter })
        return (
          <React.Fragment key={index}>
            {index > 0 && (
              <span className="text-body-md font-semibold text-muted-foreground">
                {t('equationOr')}
              </span>
            )}
            {math(`${left} = ${right}`, tone)}
          </React.Fragment>
        )
      })}
    </div>
  )
  return <NotebookRow joined={joined} move={move} className={className} />
}

/** The move in red in the row's last column: math for both-sides moves, text for rewrites. */
export function MoveCell({
  operation,
  letter,
  t,
}: {
  operation: EquationOperation
  letter?: Letter
  t: (key: string) => string
}) {
  const label = operationLatex(operation, letter)
  const rewriteKey = REWRITE_LABEL_KEYS[operation.kind]
  return (
    <div className="flex min-h-8 items-center justify-center rounded-lg border border-destructive/20 bg-destructive/5 px-1 font-semibold text-destructive">
      {label !== null ? (
        math(label, 'action', 'text-body-lg')
      ) : (
        <span className="text-body-xs leading-tight">
          {rewriteKey ? t(rewriteKey) : operation.kind}
        </span>
      )}
    </div>
  )
}
