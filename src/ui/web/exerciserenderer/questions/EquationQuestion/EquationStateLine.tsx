import React from 'react'
import { cn } from '@/infra/utils/ui'
import { equationLatex } from '@/infra/math/equation/equation_latex'
import type { EquationState } from '@/infra/math/equation/equation_types'
import { MathMarkdown } from '@/ui/web/shared/MathMarkdown'
import { EquationLine, ROW_CLASS, TONE_CLASS, type EquationLineTone } from './EquationLine'

interface EquationStateLineProps {
  state: EquationState
  tone?: EquationLineTone
  t: (key: string) => string
}

/** One notebook row: an equation, or alternatives joined by "or" (x = 2 or x = −2). */
export function EquationStateLine({ state, tone, t }: EquationStateLineProps) {
  if (state.length === 1) {
    const { left, right } = equationLatex(state[0])
    return <EquationLine left={left} right={right} tone={tone} />
  }
  return (
    <div
      dir="ltr"
      className={cn(
        'flex flex-wrap items-center justify-center gap-x-content-gap-sm gap-y-1 max-w-md mx-auto text-heading-lg',
        tone && ROW_CLASS[tone],
      )}
    >
      {state.map((eq, index) => {
        const { left, right } = equationLatex(eq)
        // KaTeX resets font-weight too, so bold has to be part of the LaTeX.
        const latex = tone ? `\\boldsymbol{${left} = ${right}}` : `${left} = ${right}`
        return (
          <React.Fragment key={index}>
            {index > 0 && (
              <span className="text-body-md font-semibold text-muted-foreground">
                {t('equationOr')}
              </span>
            )}
            <MathMarkdown content={`$${latex}$`} className={tone && TONE_CLASS[tone]} />
          </React.Fragment>
        )
      })}
    </div>
  )
}
