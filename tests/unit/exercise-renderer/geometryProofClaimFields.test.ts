import { describe, expect, it } from 'vitest'
import { buildProofProblem } from '@/lib/geometry-engine/proof-problem'
import type { Fact, FactKind } from '@/lib/geometry-engine/types'
import {
  CLAIM_SHAPES,
  boxTextForPick,
  buildClaim,
  claimTexts,
  claimableKinds,
  factRefs,
  readBox,
  readPoints,
} from '@/ui/web/exerciserenderer/questions/GeometryProofQuestion/claimFields'
import {
  ISOSCELES_ALTITUDE,
  PARALLELOGRAM_BISECTOR,
} from '../lib/geometry-engine/fixtures/proofProblems'

const POINTS = ['A', 'B', 'C', 'D']

describe('reading typed points', () => {
  it('reads the drawing’s points in any case, ignoring spaces and symbols', () => {
    expect(readPoints('ab', POINTS)).toEqual(['A', 'B'])
    expect(readPoints(' ∠A B C', POINTS)).toEqual(['A', 'B', 'C'])
  })

  it('prefers the longest name, so A1 is one point', () => {
    expect(readPoints('A1B', ['A', 'A1', 'B'])).toEqual(['A1', 'B'])
  })

  it('rejects a letter that is not a point of the drawing', () => {
    expect(readPoints('AX', POINTS)).toBeNull()
  })

  it('fills a box only with the right number of different points', () => {
    expect(readBox('AB', { size: 2 }, POINTS)).toEqual(['A', 'B'])
    expect(readBox('ABC', { size: 2 }, POINTS)).toBeNull()
    expect(readBox('AA', { size: 2 }, POINTS)).toBeNull()
  })
})

describe('building a claim', () => {
  it('waits until every box is filled', () => {
    expect(buildClaim(CLAIM_SHAPES.segment_eq!, ['AB'], '', POINTS)).toBeNull()
    expect(buildClaim(CLAIM_SHAPES.segment_eq!, ['AB', 'cd'], '', POINTS)).toEqual({
      kind: 'segment_eq',
      a: ['A', 'B'],
      b: ['C', 'D'],
    })
  })

  it('needs a size between 0° and 360° where the claim has one', () => {
    const shape = CLAIM_SHAPES.angle_measure!
    expect(buildClaim(shape, ['ABC'], '', POINTS)).toBeNull()
    expect(buildClaim(shape, ['ABC'], '400', POINTS)).toBeNull()
    expect(buildClaim(shape, ['ABC'], '40', POINTS)).toEqual({
      kind: 'angle_measure',
      angle: ['A', 'B', 'C'],
      degrees: 40,
    })
  })

  it.each(Object.keys(CLAIM_SHAPES) as FactKind[])(
    '%s: writing a fact back into boxes rebuilds it',
    (kind) => {
      const shape = CLAIM_SHAPES[kind]!
      const texts = shape.boxes.map((box) => POINTS.slice(0, box.size).join(''))
      const fact = buildClaim(shape, texts, '90', POINTS)!
      const filled = claimTexts(fact)!
      expect(buildClaim(shape, filled.texts, filled.degrees || '90', POINTS)).toEqual(fact)
    },
  )
})

describe('the drawing link', () => {
  it('puts a tapped part in a box of its size only', () => {
    expect(boxTextForPick({ kind: 'angle', points: ['B', 'A', 'C'] }, { size: 3 })).toBe('BAC')
    expect(boxTextForPick({ kind: 'segment', points: ['A', 'B'] }, { size: 3 })).toBeNull()
  })

  it('lights up the parts a claim names', () => {
    const congruent: Fact = { kind: 'triangle_congruent', t1: ['A', 'B', 'C'], t2: ['D', 'B', 'C'] }
    expect(factRefs(congruent)).toEqual([
      { kind: 'polygon', points: ['A', 'B', 'C'] },
      { kind: 'polygon', points: ['D', 'B', 'C'] },
    ])
  })
})

describe('the kinds of claim offered', () => {
  it('offers what a theorem concludes', () => {
    const kinds = claimableKinds(buildProofProblem(ISOSCELES_ALTITUDE))
    expect(kinds).toEqual(expect.arrayContaining(['segment_eq', 'angle_eq', 'triangle_congruent']))
  })

  it('offers a kind no theorem concludes only when the problem states one', () => {
    expect(claimableKinds(buildProofProblem(ISOSCELES_ALTITUDE))).not.toContain('midpoint')
    expect(claimableKinds(buildProofProblem(PARALLELOGRAM_BISECTOR))).toContain('midpoint')
  })
})
