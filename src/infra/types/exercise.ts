/**
 * @fileType utility
 * @domain types
 * @pattern exercise-content
 * @ai-summary All exercise block shapes used by both the renderer and the parser. ContentBlock is a raw `any` union — type narrowing is done at runtime in the renderer, not via TypeScript discriminated unions. Adding a new block variant requires updating the renderer switch, not just adding a type here.
 *
 * Shared Exercise Content Types
 *
 * These types are shared by the public exercise renderers and parser utilities.
 */

import type { AxisSpecV1 } from '@/infra/contracts/graphics/axis.v1'
import type { NumberLineSpecV1 } from '@/infra/contracts/graphics/numberLine.v1'
import type { GeometrySpecV1 } from '@/infra/contracts/graphics/geometry.v1'
import type { GeometryProofV1 } from '@/infra/contracts/graphics/geometry-proof.v1'
import type { AlgebraTechnique } from '@/infra/math/algebra/algebra_types'
import type { FillBlank } from '@/infra/math/blanks/blanks_match'
import type { IndependenceLevel } from '@/infra/math/equation/equation_independence'
import type { NumberLineAnswer } from '@/infra/math/numberline/numberline'
import type { MarkPointsAnswer } from '@/infra/math/points/points_marking'
import type { SystemMethod } from '@/infra/math/system/system_types'

// ---------------------------------
// Inline Rich Text (used inside question blocks - NO id)
// ---------------------------------
export interface InlineRichText {
  type: 'rich_text'
  format: 'md-math-v1'
  value: string
  mediaIds: string[]
}

// ---------------------------------
// Rich Text Block (stand-alone - HAS id)
// ---------------------------------
export interface RichTextBlock {
  id: string
  type: 'rich_text'
  format: 'md-math-v1'
  value: string
  mediaIds: string[]
}

// ---------------------------------
// Answer Types
// ---------------------------------
export interface TrueFalseAnswer {
  correctOptionId?: string
}

export interface McqOption {
  id: string
  content: InlineRichText
}

export interface McqAnswer {
  multiSelect: boolean
  options: McqOption[]
  correctOptionIds: string[]
}

export type { FillBlank }

export interface FreeResponseAnswer {
  /** An open answer's accepted answers. With blanks: each blank's first answer, in order. */
  acceptedAnswers: string[]
  /** Fill-in mode: the student fills each ___ of the prompt; one entry per ___. */
  blanks?: FillBlank[]
}

// ---------------------------------
// Question Select Block (True/False)
// ---------------------------------
export interface QuestionSelectTrueFalseBlock {
  id: string
  type: 'question_select'
  variant: 'true_false'
  selectionMode: 'single'
  prompt: InlineRichText
  options: ReadonlyArray<{
    id: 'true' | 'false'
    value: boolean
    label: InlineRichText
  }>
  answer: TrueFalseAnswer
  hint?: InlineRichText
  solution?: InlineRichText
  fullSolution?: InlineRichText
  /**
   * Admin opt-in for the per-block drawing notebook. Absent / false =
   * no notebook pill on this block. Authoritative shape lives in the
   * Admin repo's Exercises collection (see admin PR #409).
   */
  showNotebook?: boolean
  /** Optional sketch shown side-by-side with the question. See Admin PR #461. */
  attachment?: QuestionAttachment
}

// ---------------------------------
// Question Select Block (MCQ)
// ---------------------------------
export interface QuestionSelectMcqBlock {
  id: string
  type: 'question_select'
  variant: 'mcq'
  selectionMode: 'single' | 'multiple'
  prompt: InlineRichText
  answer: McqAnswer
  hint?: InlineRichText
  solution?: InlineRichText
  fullSolution?: InlineRichText
  /** See `QuestionSelectTrueFalseBlock.showNotebook`. */
  showNotebook?: boolean
  /** Optional sketch shown side-by-side with the question. See Admin PR #461. */
  attachment?: QuestionAttachment
}

// ---------------------------------
// Question Free Response Block
// ---------------------------------
export interface QuestionFreeResponseBlock {
  id: string
  type: 'question_free_response'
  prompt: InlineRichText
  answer: FreeResponseAnswer
  hint?: InlineRichText
  solution?: InlineRichText
  fullSolution?: InlineRichText
  /** See `QuestionSelectTrueFalseBlock.showNotebook`. */
  showNotebook?: boolean
  /** Optional sketch shown side-by-side with the question. See Admin PR #461. */
  attachment?: QuestionAttachment
}

// ---------------------------------
// Table Block (used inside QuestionTableBlock)
// ---------------------------------
export interface TableBlock {
  solutionFill: boolean
  headers: string[]
  rowsData: string[][]
  answers: Record<string, string> | undefined
  showBorders: boolean
  showHeader: boolean
  columnAlignment?: ('left' | 'center' | 'right')[]
}

// ---------------------------------
// Question Table Block
// ---------------------------------
export interface QuestionTableBlock {
  id: string
  type: 'question_table'
  prompt: InlineRichText
  table: TableBlock
  hint?: InlineRichText
  solution?: InlineRichText
  fullSolution?: InlineRichText
  /** See `QuestionSelectTrueFalseBlock.showNotebook`. */
  showNotebook?: boolean
  /** Optional sketch shown side-by-side with the question. See Admin PR #461. */
  attachment?: QuestionAttachment
}

// ---------------------------------
// Proof Table (used inside QuestionProofBlock)
// ---------------------------------
export interface ProofTable {
  /** Always `['טענה', 'נימוק']` (claim / reason). */
  headers: string[]
  /** Each row is `[claim, reason]`; `''` marks a blank cell. */
  rowsData: string[][]
  /** Key `"rowIdx-colIdx"` → the correct option's text. */
  answers: Record<string, string>
  /** Key `"rowIdx-colIdx"` → 2–3 choices for that blank (includes the answer). */
  options: Record<string, string[]>
}

// ---------------------------------
// Question Proof Block (geometry proof table: claim / reason)
// ---------------------------------
export interface QuestionProofBlock {
  id: string
  type: 'question_proof'
  prompt: InlineRichText
  /** The "נתון" (given) box shown above the table. */
  given?: InlineRichText
  table: ProofTable
  hint?: InlineRichText
  solution?: InlineRichText
  fullSolution?: InlineRichText
  /** See `QuestionSelectTrueFalseBlock.showNotebook`. */
  showNotebook?: boolean
  /** The proof's diagram. Rendered beside the table, not beside the card. */
  attachment?: QuestionAttachment
}

// ---------------------------------
// Latex Block
// ---------------------------------
export interface LatexBlock {
  id: string
  type: 'latex'
  latex: string
  renderMode?: 'block' | 'inline'
}

// ---------------------------------
// Matching Option (single item in left or right column)
// ---------------------------------
export interface MatchingOption {
  id: string
  content: InlineRichText
}

// ---------------------------------
// Matching Pair (answer key - which left matches which right)
// ---------------------------------
export interface MatchingPair {
  optionId: string // ID from left column
  matchId: string // ID from right column that matches
}

// ---------------------------------
// Question Matching Block
// ---------------------------------
export interface QuestionMatchingBlock {
  id: string
  type: 'question_matching'
  prompt: InlineRichText
  leftColumn: MatchingOption[] // Items to match from
  rightColumn: MatchingOption[] // Items to match to
  correctPairs: MatchingPair[] // Answer key
  shuffleRightColumn?: boolean // UI can shuffle for display
  hint?: InlineRichText
  solution?: InlineRichText
  fullSolution?: InlineRichText
  /** See `QuestionSelectTrueFalseBlock.showNotebook`. */
  showNotebook?: boolean
  /** Optional sketch shown side-by-side with the question. See Admin PR #461. */
  attachment?: QuestionAttachment
}

// ---------------------------------
// Question Equation Block
// ---------------------------------
// All math strings are LaTeX without $ delimiters.
export interface EquationSides {
  left: string
  right: string
}

export interface EquationOption {
  id: string
  label: string // Operation applied to both sides, e.g. "-3" or "+x"
}

export interface EquationStep {
  id: string
  options: EquationOption[]
  correctOptionId: string
  result: EquationSides // The equation after the correct option
}

/** Legacy dynamic input: integer coefficients of `a·x + b = c·x + d`. */
export interface LinearEquation {
  a: number
  b: number
  c: number
  d: number
}

/**
 * `steps` (default): the author writes every step's options and result.
 * `dynamic`: the author types the equation (`source`, LaTeX or plain text);
 * options are generated after every choice until x is isolated. `equation`
 * mirrors `source` and `steps` is unused. Older dynamic blocks have `linear`
 * instead of `source`.
 * `system`: two linear equations in x and y (`source` and `secondSource`),
 * solved by substitution or elimination, then one unknown at a time as in
 * dynamic mode. `equation` mirrors the first equation.
 */
export type EquationMode = 'steps' | 'dynamic' | 'system'

export interface QuestionEquationBlock {
  id: string
  type: 'question_equation'
  prompt: InlineRichText
  mode?: EquationMode
  equation: EquationSides
  steps: EquationStep[]
  source?: string
  linear?: LinearEquation
  /** System mode: the second equation. */
  secondSource?: string
  /** System mode: the method to use; without one the student picks. */
  systemMethod?: SystemMethod
  /** Dynamic and system modes: the level a student with no saved level starts at (1–4, default 1). */
  startLevel?: IndependenceLevel
  /** Dynamic and system modes: options offered per step at levels 1–3 (default 3). */
  optionCount?: 2 | 3
  /** Dynamic and system modes: move the student up or down a level automatically (default on). */
  autoLevel?: boolean
  hint?: InlineRichText
  solution?: InlineRichText
  fullSolution?: InlineRichText
  /** See `QuestionSelectTrueFalseBlock.showNotebook`. */
  showNotebook?: boolean
}

// ---------------------------------
// Question Algebra Block
// ---------------------------------
/**
 * Practice one algebraic technique on a typed expression (`source`, LaTeX or
 * plain text): open brackets, take out a common factor, reduce a fraction, or
 * compute in the order of operations. By independence level the student picks
 * the next step (1), fills the blank in the next line (2) or writes it (3).
 */
export interface QuestionAlgebraBlock {
  id: string
  type: 'question_algebra'
  prompt: InlineRichText
  technique: AlgebraTechnique
  source: string
  /** The level a student with no saved level starts at (1 choose, 2 complete, 3 write). */
  startLevel?: 1 | 2 | 3
  /** Options offered per step at level 1 (default 3). */
  optionCount?: 2 | 3
  /** Move the student up or down a level automatically (default on). */
  autoLevel?: boolean
  hint?: InlineRichText
  solution?: InlineRichText
  fullSolution?: InlineRichText
  /** See `QuestionSelectTrueFalseBlock.showNotebook`. */
  showNotebook?: boolean
}

// ---------------------------------
// SVG Hotspot (clickable region within an SVG)
// ---------------------------------
export interface SvgHotspot {
  id: string
  selector: string // CSS selector or element ID to match in SVG DOM
  label?: string // Accessible label for the hotspot
}

// ---------------------------------
// SVG Block (raw SVG markup)
// ---------------------------------
export interface SvgBlock {
  id: string
  type: 'svg'
  value: string // Raw SVG markup
  altText?: string // Accessibility description
  caption?: InlineRichText
  interactive?: boolean // If true, hotspots are clickable
  hotspots?: SvgHotspot[] // Clickable regions (only when interactive=true)
  correctHotspotIds?: string[] // Answer key: which hotspot IDs are correct
  hint?: InlineRichText
  solution?: InlineRichText
  fullSolution?: InlineRichText
  displaySize?: 'small' | 'medium' | 'large' | 'full'
}

// ---------------------------------
// Generic Question Answer (used by Geometry + Axis)
// ---------------------------------
export type QuestionAnswer =
  | { kind: 'numeric'; value: number; tolerance?: number }
  | { kind: 'mcq'; options: McqOption[]; correctOptionIds: string[] }
  | { kind: 'free_response'; acceptedAnswers: string[] }
  | { kind: 'point'; x: number; y: number; tolerance?: number }
  | { kind: 'function'; acceptedExpressions: string[] }

// ---------------------------------
// Graph Layout Type (for geometry and axis blocks)
// ---------------------------------
export type GraphLayout = 'textAbove' | 'textBelow' | 'textLeft' | 'textRight'

// ---------------------------------
// SVG Attachment Content (subset of SvgBlock — no id/type/hotspots/answers)
// ---------------------------------
export interface SvgAttachmentContent {
  value: string
  altText?: string
  caption?: InlineRichText
}

// ---------------------------------
// Question Attachment — optional visual sketch shown side-by-side with
// a question block. The attachment carries no answer state; the parent
// question owns prompt + answer + grading. Field shape mirrors what
// Admin emits for the standalone `svg`, `question_geometry`, and
// `question_axis` blocks so the same renderers can be reused.
// ---------------------------------
export type QuestionAttachment =
  | {
      kind: 'svg'
      layout: GraphLayout
      svg: SvgAttachmentContent
      displaySize?: 'small' | 'medium' | 'large' | 'full'
    }
  | {
      kind: 'geometry'
      layout: GraphLayout
      geometry: GeometrySpecV1
      displaySize?: 'small' | 'medium' | 'large' | 'full'
    }
  | {
      kind: 'axis'
      layout: GraphLayout
      axis: AxisSpecV1
      displaySize?: 'small' | 'medium' | 'large' | 'full'
    }

// ---------------------------------
// Question Geometry Block
// ---------------------------------
export interface QuestionGeometryBlock {
  id: string
  type: 'question_geometry'
  prompt: InlineRichText
  layout?: GraphLayout
  geometry: GeometrySpecV1
  displaySize?: 'small' | 'medium' | 'large' | 'full'
  answer?: QuestionAnswer
  hint?: InlineRichText
  solution?: InlineRichText
  fullSolution?: InlineRichText
}

// ---------------------------------
// Question Axis Block
// ---------------------------------
export interface QuestionAxisBlock {
  id: string
  type: 'question_axis'
  prompt: InlineRichText
  layout?: GraphLayout
  /** A coordinate plane, or a number line (`kind: 'numberLine'`). */
  axis: AxisSpecV1 | NumberLineSpecV1
  displaySize?: 'small' | 'medium' | 'large' | 'full'
  /**
   * With `kind: 'points'` the student marks points on the plane; with
   * `kind: 'numberLine'` they fill in boxes and place numbers on the line.
   */
  answer?: QuestionAnswer | MarkPointsAnswer | NumberLineAnswer
  hint?: InlineRichText
  solution?: InlineRichText
  fullSolution?: InlineRichText
}

/** An axis block drawing a coordinate plane (what parsers and importers create). */
export type PlaneAxisBlock = QuestionAxisBlock & { axis: AxisSpecV1 }

/** An axis question the student answers by marking points; other axis blocks only draw. */
export type MarkPointsBlock = QuestionAxisBlock & { axis: AxisSpecV1; answer: MarkPointsAnswer }

/** An axis question on a number line: boxes to fill in and numbers to place. */
export type NumberLineBlock = QuestionAxisBlock & {
  axis: NumberLineSpecV1
  answer: NumberLineAnswer
}

export function isMarkPointsBlock(block: { type: string }): block is MarkPointsBlock {
  const answer = (block as { answer?: { kind?: unknown } }).answer
  return block.type === 'question_axis' && answer?.kind === 'points'
}

export function isNumberLineBlock(block: { type: string }): block is NumberLineBlock {
  const { axis, answer } = block as { axis?: { kind?: unknown }; answer?: { kind?: unknown } }
  return (
    block.type === 'question_axis' && axis?.kind === 'numberLine' && answer?.kind === 'numberLine'
  )
}

/** An axis block the student answers, rather than a picture. */
export const isAxisQuestion = (block: { type: string }): boolean =>
  isMarkPointsBlock(block) || isNumberLineBlock(block)

/** A geometry drawing with goals: the student proves them step by step. */
export type GeometryProofBlock = QuestionGeometryBlock & {
  geometry: GeometrySpecV1 & { proof: GeometryProofV1 }
}

export function isGeometryProof(block: { type: string }): block is GeometryProofBlock {
  const goals = (block as { geometry?: { proof?: { goals?: unknown } } }).geometry?.proof?.goals
  return block.type === 'question_geometry' && Array.isArray(goals) && goals.length > 0
}

/** A drawing the student answers on (an axis, a geometry proof), rather than a picture. */
export const isDrawingQuestion = (block: { type: string }): boolean =>
  isAxisQuestion(block) || isGeometryProof(block)

// ---------------------------------
// Multi-Axis Graph Item (single graph within multi-axis block)
// ---------------------------------
export interface MultiAxisGraphItem {
  id: string
  label: string
  axis: AxisSpecV1
  order: number
}

// ---------------------------------
// Question Multi-Axis Block (multiple graphs in one block)
// ---------------------------------
export interface QuestionMultiAxisBlock {
  id: string
  type: 'question_multi_axis'
  prompt?: InlineRichText
  textPosition: 'above' | 'below'
  columnsPerRow?: 1 | 2 | 4
  graphs: MultiAxisGraphItem[]
}

// ---------------------------------
// HTML Block (WYSIWYG rich content + optional guided explanation)
// ---------------------------------
export interface HtmlBlock {
  id: string
  type: 'html'
  html: string
  /** When present, the block renders a guided explanation runner instead of static HTML. */
  guidedExplanation?: import('@/infra/contracts/guided-explanation/v1').GuidedExplanationV1
}

// ---------------------------------
// Media Block (reference to a single media item)
// ---------------------------------
export interface MediaBlock {
  id: string
  type: 'media'
  mediaId: string
}

// ---------------------------------
// Union Type
// ---------------------------------
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- pre-existing placeholder; the real union lives in ExerciseRenderer's type file. Narrowing here would cascade into every ContentBlock[] consumer.
export type ContentBlock = any

// ---------------------------------
// Content Container
// ---------------------------------
export interface ContentData {
  blocks: ContentBlock[]
}

export interface ExerciseBlockGroup {
  blocks: ContentBlock[]
  sectionIndex: number | null
  /** Section's Payload `title` field — used by label computation to parse `סעיף X` prefixes. Preamble groups (sectionIndex === null) leave this undefined. */
  title?: string | null
}

export type ExerciseContent = ContentData

export const ContentSchema = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- pass-through stub kept for API compatibility with call sites that expected a Zod-like shape.
  parse: (value: unknown): any => value,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- see parse.
  safeParse: (value: unknown): any => ({ success: true, data: value }),
}

export const RichTextBlockSchema = ContentSchema
export const QuestionFreeResponseBlockSchema = ContentSchema
export const QuestionSelectBlockSchema = ContentSchema

// ---------------------------------
// ID Generator (browser and server compatible)
// ---------------------------------
export function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return 'b-' + Math.random().toString(36).substring(2, 9)
}
