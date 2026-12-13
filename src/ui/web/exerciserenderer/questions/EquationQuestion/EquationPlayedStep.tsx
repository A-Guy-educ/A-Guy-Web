import React from 'react'
import type { EquationOperation, EquationState, Letter } from '@/infra/math/equation/equation_types'
import { MoveCell, NotebookRule, StateRow } from './NotebookRow'

interface EquationPlayedStepProps {
  operation: EquationOperation
  after: EquationState
  helpful: boolean
  /** The unknown's letter, y in the second part of a system. */
  letter?: Letter
  t: (key: string) => string
}

/**
 * One notebook step: a rule, then the line with the move that led to it on
 * the right — green when the move helped.
 */
export function EquationPlayedStep({
  operation,
  after,
  helpful,
  letter,
  t,
}: EquationPlayedStepProps) {
  return (
    <>
      <NotebookRule />
      <StateRow
        state={after}
        move={<MoveCell operation={operation} letter={letter} t={t} />}
        tone={helpful ? 'helpful' : undefined}
        letter={letter}
        t={t}
      />
    </>
  )
}
