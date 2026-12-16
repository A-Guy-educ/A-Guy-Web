/**
 * Points drawn on a line, read off the drawing as `between` facts.
 *
 * A point that sits on a drawn segment lies between its ends, and any three
 * points along one drawn segment are in that order. Angle addition, linear
 * pairs and vertical angles all need these, and a textbook reads them off
 * the picture, so the author doesn't type them.
 *
 * A drawn segment is a line, or a side of a triangle or rectangle. A point
 * counts as on it when it is within 1% of the segment's length, so points
 * placed by hand still count.
 */
import type { Fact, PointName, Seg } from './types'
import type { PlacedPoint } from './sandbox'

const ON_LINE_TOLERANCE = 0.01

interface PointAlong {
  name: PointName
  /** 0 at the segment's start, 1 at its end. */
  t: number
}

function pointsAlong(
  from: PlacedPoint,
  to: PlacedPoint,
  points: readonly PlacedPoint[],
): PointAlong[] {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const lengthSq = dx * dx + dy * dy
  if (lengthSq === 0) return []
  const length = Math.sqrt(lengthSq)
  return points
    .map((p) => {
      const t = ((p.x - from.x) * dx + (p.y - from.y) * dy) / lengthSq
      const offLine = Math.abs((p.x - from.x) * dy - (p.y - from.y) * dx) / length
      return { name: p.name, t, offLine }
    })
    .filter(
      (p) =>
        p.offLine <= ON_LINE_TOLERANCE * length &&
        p.t >= -ON_LINE_TOLERANCE &&
        p.t <= 1 + ON_LINE_TOLERANCE,
    )
    .sort((a, b) => a.t - b.t)
}

/**
 * Each drawn line with the points on it, in order along it (["A", "E", "B"]
 * for E drawn on AB). A line drawn twice (a line and a triangle's side) is
 * listed once.
 */
export function drawnLineOrders(
  points: readonly PlacedPoint[],
  segments: readonly Seg[],
): PointName[][] {
  const byName = new Map(points.map((p) => [p.name, p]))
  const seen = new Set<string>()
  const lines: PointName[][] = []
  for (const [fromName, toName] of segments) {
    const from = byName.get(fromName)
    const to = byName.get(toName)
    if (!from || !to) continue
    const names = pointsAlong(from, to, points).map((p) => p.name)
    const key = [...names].sort().join(',')
    if (names.length < 2 || seen.has(key)) continue
    seen.add(key)
    lines.push(names)
  }
  return lines
}

export function computeOnLineFacts(
  points: readonly PlacedPoint[],
  segments: readonly Seg[],
): Fact[] {
  const byName = new Map(points.map((p) => [p.name, p]))
  const facts: Fact[] = []
  for (const [fromName, toName] of segments) {
    const from = byName.get(fromName)
    const to = byName.get(toName)
    if (!from || !to) continue
    const along = pointsAlong(from, to, points)
    for (let i = 0; i < along.length; i++) {
      for (let j = i + 1; j < along.length; j++) {
        for (let k = j + 1; k < along.length; k++) {
          facts.push({ kind: 'between', a: along[i]!.name, m: along[j]!.name, b: along[k]!.name })
        }
      }
    }
  }
  return facts
}
