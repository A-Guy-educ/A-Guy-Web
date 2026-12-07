import React from 'react'
import { cn } from '@/infra/utils/ui'
import { MathMarkdown } from '@/ui/web/shared/MathMarkdown'

interface AlgebraLineProps {
  latex: string
  /** Lines after the first start with `=`. */
  continued?: boolean
  /** The finished line, in bold green. */
  final?: boolean
  /** The line with a blank still to fill, in grey. */
  pending?: boolean
}

/** One notebook row. Math stays LTR on Hebrew pages. */
export function AlgebraLine({ latex, continued, final, pending }: AlgebraLineProps) {
  const line = continued ? `= ${latex}` : latex
  // `.katex` sets its own color and resets font-weight, so the tone targets
  // it and bold has to be part of the LaTeX.
  return (
    <div dir="ltr" className="max-w-md mx-auto text-center text-heading-lg">
      <MathMarkdown
        content={final ? `$\\boldsymbol{${line}}$` : `$${line}$`}
        className={cn(
          final && '[&_.katex]:text-success',
          pending && '[&_.katex]:text-muted-foreground',
        )}
      />
    </div>
  )
}
