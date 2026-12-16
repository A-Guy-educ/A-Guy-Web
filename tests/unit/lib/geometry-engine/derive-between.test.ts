import { describe, expect, it } from 'vitest'
import { computeOnLineFacts } from '@/lib/geometry-engine/derive-between'
import type { PlacedPoint } from '@/lib/geometry-engine/sandbox'

const pt = (name: string, x: number, y: number): PlacedPoint => ({ name, x, y })

describe('computeOnLineFacts', () => {
  it('puts a point drawn on a segment between its ends', () => {
    const facts = computeOnLineFacts([pt('A', 0, 0), pt('B', 10, 0), pt('M', 4, 0)], [['A', 'B']])
    expect(facts).toEqual([{ kind: 'between', a: 'A', m: 'M', b: 'B' }])
  })

  it('orders every three points along one segment', () => {
    const facts = computeOnLineFacts(
      [pt('E', 0, 0), pt('F', 8, 8), pt('A', 2, 2), pt('C', 6, 6)],
      [['E', 'F']],
    )
    expect(facts).toEqual([
      { kind: 'between', a: 'E', m: 'A', b: 'C' },
      { kind: 'between', a: 'E', m: 'A', b: 'F' },
      { kind: 'between', a: 'E', m: 'C', b: 'F' },
      { kind: 'between', a: 'A', m: 'C', b: 'F' },
    ])
  })

  it('counts a point placed by hand a little off the line', () => {
    const facts = computeOnLineFacts(
      [pt('A', 0, 0), pt('B', 100, 0), pt('M', 50, 0.8)],
      [['A', 'B']],
    )
    expect(facts).toHaveLength(1)
  })

  it('ignores a point clearly off the line', () => {
    expect(
      computeOnLineFacts([pt('A', 0, 0), pt('B', 100, 0), pt('M', 50, 5)], [['A', 'B']]),
    ).toEqual([])
  })

  it('ignores a point on the line but past the drawn segment', () => {
    expect(
      computeOnLineFacts([pt('A', 0, 0), pt('B', 10, 0), pt('X', 15, 0)], [['A', 'B']]),
    ).toEqual([])
  })

  it('skips segments whose ends are not points of the drawing', () => {
    expect(computeOnLineFacts([pt('A', 0, 0)], [['A', 'Z']])).toEqual([])
  })
})
