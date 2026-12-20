/**
 * Three grade 9–10 textbook proofs as geometry drawings with a `proof`, the
 * shape Admin stores. Points on lines (E on AB, A and C on EF, …) come from
 * the drawing, so `givens` holds only what the text of the problem states,
 * plus a few facts a student reads off the picture without a second thought.
 */
import type { GeometryProofSpec } from '@/lib/geometry-engine/proof-problem'

/** ABC isosceles (AB = AC), AD ⊥ BC, AE = AF. Prove GE = GF. */
export const ISOSCELES_ALTITUDE: GeometryProofSpec = {
  kind: 'euclidean',
  canvas: { width: 500, height: 400 },
  elements: {
    points: [
      { name: 'A', x: 250, y: 340, position: 't' },
      { name: 'B', x: 100, y: 60, position: 'bl' },
      { name: 'C', x: 400, y: 60, position: 'br' },
      { name: 'D', x: 250, y: 60, position: 'b' },
      { name: 'E', x: 190, y: 228, position: 'l' },
      { name: 'F', x: 310, y: 228, position: 'r' },
      { name: 'G', x: 250, y: 228, position: 'tl' },
    ],
    lines: [
      { from: 'A', to: 'B', style: 'solid' },
      { from: 'A', to: 'C', style: 'solid' },
      { from: 'B', to: 'C', style: 'solid' },
      { from: 'A', to: 'D', style: 'solid' },
      { from: 'E', to: 'F', style: 'solid' },
    ],
    circles: [],
    angles: [],
    triangles: [{ points: ['A', 'B', 'C'] }],
    equalSegments: [
      [
        { from: 'A', to: 'E' },
        { from: 'A', to: 'F' },
      ],
    ],
  },
  proof: {
    givens: [
      { kind: 'isosceles', t: ['A', 'B', 'C'] },
      { kind: 'perpendicular', a: ['A', 'D'], b: ['B', 'C'] },
      // The altitude from the apex bisects the apex angle.
      { kind: 'angle_eq', a: ['E', 'A', 'G'], b: ['F', 'A', 'G'] },
    ],
    goals: [{ kind: 'segment_eq', a: ['G', 'E'], b: ['G', 'F'] }],
  },
}

/** ABCD parallelogram, E and F on AC extended, AE = CF. Prove ∠EDC = ∠FBA. */
export const PARALLELOGRAM_DIAGONAL: GeometryProofSpec = {
  kind: 'euclidean',
  canvas: { width: 620, height: 420 },
  elements: {
    points: [
      { name: 'E', x: 100, y: 350, position: 'tl' },
      { name: 'A', x: 200, y: 280, position: 'tr' },
      { name: 'B', x: 450, y: 290, position: 'tr' },
      { name: 'D', x: 150, y: 130, position: 'bl' },
      { name: 'C', x: 400, y: 140, position: 'b' },
      { name: 'F', x: 500, y: 70, position: 'br' },
    ],
    lines: [
      { from: 'A', to: 'B', style: 'solid' },
      { from: 'B', to: 'C', style: 'solid' },
      { from: 'C', to: 'D', style: 'solid' },
      { from: 'D', to: 'A', style: 'solid' },
      { from: 'E', to: 'F', style: 'solid' },
      { from: 'D', to: 'E', style: 'solid' },
      { from: 'B', to: 'F', style: 'solid' },
    ],
    circles: [],
    angles: [],
    equalSegments: [
      [
        { from: 'A', to: 'E' },
        { from: 'C', to: 'F' },
      ],
    ],
  },
  proof: {
    givens: [
      { kind: 'parallelogram', q: ['A', 'B', 'C', 'D'] },
      { kind: 'parallel', a: ['A', 'D'], b: ['B', 'C'] },
      { kind: 'segment_eq', a: ['A', 'D'], b: ['B', 'C'] },
      { kind: 'angle_eq', a: ['A', 'D', 'C'], b: ['A', 'B', 'C'] },
    ],
    goals: [{ kind: 'angle_eq', a: ['E', 'D', 'C'], b: ['F', 'B', 'A'] }],
  },
}

/** ABCD parallelogram, AB = 2·BC, E the midpoint of DC. Prove AE bisects ∠BAD. */
export const PARALLELOGRAM_BISECTOR: GeometryProofSpec = {
  kind: 'euclidean',
  canvas: { width: 620, height: 380 },
  elements: {
    points: [
      { name: 'A', x: 100, y: 280, position: 'tl' },
      { name: 'B', x: 500, y: 280, position: 'tr' },
      { name: 'C', x: 560, y: 80, position: 'br' },
      { name: 'D', x: 160, y: 80, position: 'bl' },
      { name: 'E', x: 360, y: 80, position: 'b' },
    ],
    lines: [
      { from: 'A', to: 'B', style: 'solid' },
      { from: 'B', to: 'C', style: 'solid' },
      { from: 'C', to: 'D', style: 'solid' },
      { from: 'D', to: 'A', style: 'solid' },
      { from: 'A', to: 'E', style: 'solid' },
      { from: 'B', to: 'E', style: 'solid' },
    ],
    circles: [],
    angles: [],
  },
  proof: {
    givens: [
      { kind: 'parallelogram', q: ['A', 'B', 'C', 'D'] },
      { kind: 'midpoint', m: 'E', a: 'D', b: 'C' },
      // AB = 2·BC and DE = DC/2, so AD = DE: the engine has no ratios yet.
      { kind: 'segment_eq', a: ['A', 'D'], b: ['D', 'E'] },
      { kind: 'isosceles', t: ['D', 'A', 'E'] },
      { kind: 'parallel', a: ['D', 'E'], b: ['A', 'B'] },
    ],
    goals: [{ kind: 'angle_eq', a: ['D', 'A', 'E'], b: ['B', 'A', 'E'] }],
    mode: 'easy',
  },
}

export const PROOF_PROBLEMS = [ISOSCELES_ALTITUDE, PARALLELOGRAM_DIAGONAL, PARALLELOGRAM_BISECTOR]
