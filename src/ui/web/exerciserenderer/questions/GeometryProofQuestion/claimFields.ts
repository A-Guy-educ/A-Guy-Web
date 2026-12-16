/**
 * The claims a student can write in a geometry proof, as boxes of point
 * letters: "AB = CD" is two boxes of two points, "△ABC ≅ △DEF" two of three.
 * Reads what was typed into point names of the drawing and builds the fact.
 */
import type { GeometryRef } from '@/infra/utils/graphics/geometry-refs'
import { lemmasConcluding, type ProofProblem } from '@/lib/geometry-engine/proof-problem'
import type {
  Angle,
  Fact,
  FactKind,
  PointName,
  Quad,
  Seg,
  Triangle,
} from '@/lib/geometry-engine/types'

export interface ClaimBox {
  /** How many points the box takes. */
  size: number
  prefix?: '∠' | '△'
}

export interface ClaimShape {
  boxes: readonly ClaimBox[]
  /** Written between the boxes. */
  separator: string
  /** Asks for a number of degrees after the boxes. */
  degrees?: boolean
  build: (points: readonly PointName[][], degrees: number) => Fact
}

const seg = (p: PointName[]) => p as unknown as Seg
const angle = (p: PointName[]) => p as unknown as Angle
const tri = (p: PointName[]) => p as unknown as Triangle
const quad = (p: PointName[]) => p as unknown as Quad

const SEGMENTS: readonly ClaimBox[] = [{ size: 2 }, { size: 2 }]
const ANGLES: readonly ClaimBox[] = [
  { size: 3, prefix: '∠' },
  { size: 3, prefix: '∠' },
]
const TRIANGLES: readonly ClaimBox[] = [
  { size: 3, prefix: '△' },
  { size: 3, prefix: '△' },
]
const QUAD: readonly ClaimBox[] = [{ size: 4 }]

export const CLAIM_SHAPES: Partial<Record<FactKind, ClaimShape>> = {
  segment_eq: {
    boxes: SEGMENTS,
    separator: '=',
    build: ([a, b]) => ({ kind: 'segment_eq', a: seg(a!), b: seg(b!) }),
  },
  angle_eq: {
    boxes: ANGLES,
    separator: '=',
    build: ([a, b]) => ({ kind: 'angle_eq', a: angle(a!), b: angle(b!) }),
  },
  angle_measure: {
    boxes: [{ size: 3, prefix: '∠' }],
    separator: '',
    degrees: true,
    build: ([a], degrees) => ({ kind: 'angle_measure', angle: angle(a!), degrees }),
  },
  angle_sum: {
    boxes: ANGLES,
    separator: '+',
    degrees: true,
    build: ([a, b], degrees) => ({ kind: 'angle_sum', angles: [angle(a!), angle(b!)], degrees }),
  },
  triangle_congruent: {
    boxes: TRIANGLES,
    separator: '≅',
    build: ([a, b]) => ({ kind: 'triangle_congruent', t1: tri(a!), t2: tri(b!) }),
  },
  triangle_similar: {
    boxes: TRIANGLES,
    separator: '∼',
    build: ([a, b]) => ({ kind: 'triangle_similar', t1: tri(a!), t2: tri(b!) }),
  },
  parallel: {
    boxes: SEGMENTS,
    separator: '∥',
    build: ([a, b]) => ({ kind: 'parallel', a: seg(a!), b: seg(b!) }),
  },
  perpendicular: {
    boxes: SEGMENTS,
    separator: '⊥',
    build: ([a, b]) => ({ kind: 'perpendicular', a: seg(a!), b: seg(b!) }),
  },
  midpoint: {
    boxes: [{ size: 1 }, { size: 2 }],
    separator: 'אמצע',
    build: ([m, ab]) => ({ kind: 'midpoint', m: m![0]!, a: ab![0]!, b: ab![1]! }),
  },
  isosceles: {
    boxes: [{ size: 3, prefix: '△' }],
    separator: '',
    build: ([t]) => ({ kind: 'isosceles', t: tri(t!) }),
  },
  parallelogram: {
    boxes: QUAD,
    separator: '',
    build: ([q]) => ({ kind: 'parallelogram', q: quad(q!) }),
  },
  rectangle: { boxes: QUAD, separator: '', build: ([q]) => ({ kind: 'rectangle', q: quad(q!) }) },
  rhombus: { boxes: QUAD, separator: '', build: ([q]) => ({ kind: 'rhombus', q: quad(q!) }) },
  square: { boxes: QUAD, separator: '', build: ([q]) => ({ kind: 'square', q: quad(q!) }) },
}

/** The kinds of claim to offer: those a theorem concludes, and those the problem states. */
export function claimableKinds(problem: ProofProblem): FactKind[] {
  const stated = new Set([...problem.shownGivens, ...problem.goals].map((fact) => fact.kind))
  return (Object.keys(CLAIM_SHAPES) as FactKind[]).filter(
    (kind) => stated.has(kind) || lemmasConcluding(kind).length > 0,
  )
}

/**
 * The drawing's points in what was typed, longest names first so "A1" wins
 * over "A". Null when something typed isn't a point.
 */
export function readPoints(text: string, pointNames: readonly PointName[]): PointName[] | null {
  const names = [...pointNames].sort((a, b) => b.length - a.length)
  const typed = text.replace(/[\s∠△]/g, '')
  const points: PointName[] = []
  let at = 0
  while (at < typed.length) {
    const rest = typed.slice(at).toUpperCase()
    const name = names.find((n) => rest.startsWith(n.toUpperCase()))
    if (!name) return null
    points.push(name)
    at += name.length
  }
  return points
}

/** A box is filled when it names `size` different points of the drawing. */
export function readBox(
  text: string,
  box: ClaimBox,
  pointNames: readonly PointName[],
): PointName[] | null {
  const points = readPoints(text, pointNames)
  if (!points || points.length !== box.size) return null
  return new Set(points).size === points.length ? points : null
}

/** The claim the boxes spell out, or null until every box is filled. */
export function buildClaim(
  shape: ClaimShape,
  texts: readonly string[],
  degreesText: string,
  pointNames: readonly PointName[],
): Fact | null {
  const points = shape.boxes.map((box, i) => readBox(texts[i] ?? '', box, pointNames))
  if (points.some((p) => p === null)) return null
  const degrees = Number(degreesText)
  if (shape.degrees && !(degrees > 0 && degrees < 360)) return null
  return shape.build(points as PointName[][], degrees)
}

/** The boxes and degrees that spell out a fact; null for kinds the student doesn't write. */
export function claimTexts(fact: Fact): { texts: string[]; degrees: string } | null {
  const join = (points: readonly PointName[]) => points.join('')
  const texts = ((): string[] | null => {
    switch (fact.kind) {
      case 'segment_eq':
      case 'angle_eq':
      case 'parallel':
      case 'perpendicular':
        return [join(fact.a), join(fact.b)]
      case 'angle_measure':
        return [join(fact.angle)]
      case 'angle_sum':
        return fact.angles.length === 2 ? fact.angles.map(join) : null
      case 'triangle_congruent':
      case 'triangle_similar':
        return [join(fact.t1), join(fact.t2)]
      case 'midpoint':
        return [fact.m, fact.a + fact.b]
      case 'isosceles':
        return [join(fact.t)]
      case 'parallelogram':
      case 'rectangle':
      case 'rhombus':
      case 'square':
        return [join(fact.q)]
      default:
        return null
    }
  })()
  if (!texts) return null
  const degrees = 'degrees' in fact && typeof fact.degrees === 'number' ? String(fact.degrees) : ''
  return { texts, degrees }
}

/** What a tap on the drawing puts in a box of this size: the part's points, if it has that many. */
export function boxTextForPick(ref: GeometryRef, box: ClaimBox): string | null {
  return ref.points.length === box.size ? ref.points.join('') : null
}

/** The parts of the drawing a fact talks about, to light up. */
export function factRefs(fact: Fact): GeometryRef[] {
  switch (fact.kind) {
    case 'segment_eq':
    case 'parallel':
    case 'perpendicular':
      return [
        { kind: 'segment', points: fact.a },
        { kind: 'segment', points: fact.b },
      ]
    case 'angle_eq':
      return [
        { kind: 'angle', points: fact.a },
        { kind: 'angle', points: fact.b },
      ]
    case 'angle_measure':
      return [{ kind: 'angle', points: fact.angle }]
    case 'angle_sum':
      return fact.angles.map((points) => ({ kind: 'angle', points }))
    case 'triangle_congruent':
    case 'triangle_similar':
      return [
        { kind: 'polygon', points: fact.t1 },
        { kind: 'polygon', points: fact.t2 },
      ]
    case 'isosceles':
    case 'triangle_exists':
      return [{ kind: 'polygon', points: fact.t }]
    case 'parallelogram':
    case 'rectangle':
    case 'rhombus':
    case 'square':
    case 'trapezoid':
    case 'trapezoid_isosceles':
      return [{ kind: 'polygon', points: fact.q }]
    case 'midpoint':
      return [{ kind: 'segment', points: [fact.a, fact.b] }]
    default:
      return []
  }
}
