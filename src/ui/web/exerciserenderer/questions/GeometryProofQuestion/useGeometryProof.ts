'use client'

import { useMemo, useState } from 'react'
import {
  checkStep,
  isProofComplete,
  type ProofMode,
  type StepRejection,
} from '@/lib/geometry-engine/proof-problem'
import type { Fact } from '@/lib/geometry-engine/types'
import type { GeometryProofBlock, UserAnswer } from '../../types'
import { proofProblemOf, replayProofAnswer } from '../../utils/geometryProofAnswer'

export type ProofRejection = StepRejection & { claim: Fact }

/** Mistakes in the math, which count as a wrong attempt; the rest are slips. */
const WRONG_ATTEMPTS: ReadonlySet<StepRejection['why']> = new Set(['not_justified', 'wrong_reason'])

/**
 * The proof the student is writing: the saved steps replayed against the
 * problem, the mode, and adding or removing a step. The steps live in the
 * answer, so they persist like any other answer.
 */
export function useGeometryProof(
  question: GeometryProofBlock,
  answer: UserAnswer,
  onChange: (answer: UserAnswer) => void,
  onWrongStep?: () => void,
) {
  const problem = proofProblemOf(question)
  const { steps, state } = useMemo(() => replayProofAnswer(question, answer), [question, answer])
  const [mode, setMode] = useState<ProofMode>(problem.startMode)
  const [rejection, setRejection] = useState<ProofRejection | null>(null)

  /** Adds the step when it holds; returns whether it did. `reason` is ignored in easy mode. */
  const addStep = (claim: Fact, reason: string | null): boolean => {
    const outcome = checkStep(problem, state, claim, mode === 'easy' ? null : reason)
    if (!outcome.ok) {
      setRejection({ ...outcome, claim })
      if (WRONG_ATTEMPTS.has(outcome.why)) onWrongStep?.()
      return false
    }
    setRejection(null)
    onChange({ type: 'geometryProof', steps: [...steps, outcome.step] })
    return true
  }

  const removeLastStep = () => {
    setRejection(null)
    onChange({ type: 'geometryProof', steps: steps.slice(0, -1) })
  }

  return {
    problem,
    steps,
    state,
    solved: isProofComplete(problem, state),
    mode,
    setMode,
    rejection,
    addStep,
    removeLastStep,
  }
}
