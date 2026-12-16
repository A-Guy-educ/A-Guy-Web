/**
 * Geometry blocks as Admin authors them: a plain drawing (a picture), and
 * the same kind of drawing with goals, which makes it a proof the student
 * writes (the isosceles-altitude textbook problem).
 */
import type {
  GeometryProofBlock,
  InlineRichText,
  QuestionGeometryBlock,
} from '@/infra/types/exercise'
import type { ProofStep } from '@/lib/geometry-engine/proof-problem'
import { ISOSCELES_ALTITUDE } from '../../lib/geometry-engine/fixtures/proofProblems'

const text = (value = ''): InlineRichText => ({
  type: 'rich_text',
  format: 'md-math-v1',
  value,
  mediaIds: [],
})

export const plainGeometryBlock = (): QuestionGeometryBlock => {
  const { proof: _, ...drawing } = ISOSCELES_ALTITUDE
  return {
    id: 'geometry-plain',
    type: 'question_geometry',
    prompt: text(),
    layout: 'textRight',
    geometry: drawing,
  }
}

export const geometryProofBlock = (): GeometryProofBlock => ({
  id: 'geometry-proof',
  type: 'question_geometry',
  prompt: text('המשולש ABC שווה־שוקיים, AD ⊥ BC ו־AE = AF. הוכיחו ש־GE = GF.'),
  layout: 'textRight',
  geometry: ISOSCELES_ALTITUDE,
})

/** The three steps that prove GE = GF. */
export const ISOSCELES_PROOF: readonly ProofStep[] = [
  { claim: { kind: 'segment_eq', a: ['A', 'G'], b: ['A', 'G'] }, reason: 'reflexive_segment_eq' },
  {
    claim: { kind: 'triangle_congruent', t1: ['E', 'A', 'G'], t2: ['F', 'A', 'G'] },
    reason: 'congruence_sas',
  },
  { claim: { kind: 'segment_eq', a: ['G', 'E'], b: ['G', 'F'] }, reason: 'cpctc_side' },
]
