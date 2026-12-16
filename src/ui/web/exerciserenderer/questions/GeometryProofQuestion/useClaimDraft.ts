'use client'

import { useState } from 'react'
import type { GeometryRef } from '@/infra/utils/graphics/geometry-refs'
import type { Fact, FactKind, PointName } from '@/lib/geometry-engine/types'
import { CLAIM_SHAPES, boxTextForPick, buildClaim, claimTexts } from './claimFields'

/**
 * The claim the student is writing: its kind, what is typed in each box,
 * the degrees, the reason picked, and which box a tap on the drawing fills.
 */
export function useClaimDraft(kinds: readonly FactKind[], pointNames: readonly PointName[]) {
  const [kind, setKindState] = useState<FactKind>(kinds[0] ?? 'segment_eq')
  const [texts, setTexts] = useState<readonly string[]>([])
  const [degrees, setDegrees] = useState('')
  const [reason, setReason] = useState('')
  const [activeBox, setActiveBox] = useState(0)
  const shape = CLAIM_SHAPES[kind] ?? CLAIM_SHAPES.segment_eq!

  const clear = () => {
    setTexts([])
    setDegrees('')
    setReason('')
    setActiveBox(0)
  }

  const setKind = (next: FactKind) => {
    setKindState(next)
    clear()
  }

  const setBox = (index: number, text: string) =>
    setTexts((prev) =>
      Array.from({ length: Math.max(prev.length, index + 1) }, (_, i) =>
        i === index ? text : (prev[i] ?? ''),
      ),
    )

  /** A tap on the drawing fills the box the student is on, then moves to the next. */
  const pick = (ref: GeometryRef) => {
    const box = shape.boxes[activeBox]
    const text = box ? boxTextForPick(ref, box) : null
    if (!text) return
    setBox(activeBox, text)
    setActiveBox(Math.min(activeBox + 1, shape.boxes.length - 1))
  }

  /** Writes a suggested fact into the boxes, for the student to check and add. */
  const fill = (fact: Fact) => {
    const filled = claimTexts(fact)
    if (!filled || !CLAIM_SHAPES[fact.kind]) return
    setKindState(fact.kind)
    setTexts(filled.texts)
    setDegrees(filled.degrees)
    setReason('')
    setActiveBox(0)
  }

  return {
    kind,
    setKind,
    shape,
    texts,
    setBox,
    degrees,
    setDegrees,
    reason,
    setReason,
    activeBox,
    setActiveBox,
    pick,
    fill,
    clear,
    claim: buildClaim(shape, texts, degrees, pointNames),
  }
}
