/**
 * Type definitions for Exercise Renderer
 *
 * Supports block-based structure with multiple question blocks
 */

import type {
  EquationStep,
  ExerciseBlockGroup,
  FillBlank,
  GeometryProofBlock,
  MarkPointsBlock,
  NumberLineBlock,
  QuestionAlgebraBlock,
  QuestionAxisBlock,
  QuestionEquationBlock,
  LatexBlock,
  QuestionAttachment,
  QuestionMatchingBlock,
  QuestionProofBlock,
  ProofTable,
  SvgBlock,
  MatchingOption,
  MatchingPair,
  SvgHotspot,
  MediaBlock,
} from '@/infra/types/exercise'
import type { EquationOperation } from '@/infra/math/equation/equation_types'
import type { PlanePoint } from '@/infra/math/points/points_marking'
import type { SystemMethod, SystemMove } from '@/infra/math/system/system_types'
import type { ProofStep } from '@/lib/geometry-engine/proof-problem'
import type { RejectedStep } from '@/lib/geometry-engine/tutor-brief'

// Axis questions: points to mark on a plane, or a number line to fill in; other axis blocks only draw.
export { isAxisQuestion, isMarkPointsBlock, isNumberLineBlock } from '@/infra/types/exercise'
// A geometry drawing with goals the student proves; other geometry blocks only draw.
export { isDrawingQuestion, isGeometryProof } from '@/infra/types/exercise'

export type {
  EquationStep,
  ExerciseBlockGroup,
  FillBlank,
  GeometryProofBlock,
  MarkPointsBlock,
  NumberLineBlock,
  QuestionAlgebraBlock,
  QuestionAxisBlock,
  QuestionEquationBlock,
  LatexBlock,
  QuestionAttachment,
  QuestionMatchingBlock,
  QuestionProofBlock,
  ProofTable,
  SvgBlock,
  MatchingOption,
  MatchingPair,
  SvgHotspot,
  MediaBlock,
}

export type PreviewMode = 'student' | 'debug'

export type UserAnswer =
  | { type: 'mcq'; selectedIds: string[] }
  | { type: 'true_false'; value: boolean | null }
  | { type: 'free_response'; value: string }
  // Fill-in questions record what is in each blank, in order.
  | { type: 'blanks'; values: string[] }
  | { type: 'table'; cellValues: Record<string, string> }
  | { type: 'matching'; connections: Array<{ leftId: string; rightId: string }> }
  // Dynamic mode records each chosen operation; completedSteps counts them.
  | { type: 'equation'; completedSteps: number; operations?: EquationOperation[] }
  // Algebra techniques record the key of each correct line chosen.
  | { type: 'algebra'; steps: string[] }
  // Systems of equations record the method (when the student picks it) and every move.
  | { type: 'system'; method: SystemMethod | null; moves: SystemMove[] }
  // Marked points, one slot per target point; null where nothing is marked yet.
  | { type: 'points'; points: Array<PlanePoint | null> }
  // A number line: what is in each box (in line order) and where each number was placed.
  | { type: 'numberLine'; values: string[]; marks: Array<number | null> }
  | { type: 'svg'; selectedHotspotIds: string[] }
  // A geometry proof: each accepted step, a claim and its reason, in order,
  // and the step turned down last (for the AI tutor).
  | { type: 'geometryProof'; steps: ProofStep[]; rejected?: RejectedStep }

export interface TableCellResult {
  key: string
  isCorrect: boolean
}

export interface CheckResult {
  isCorrect: boolean
  message?: string
}

/**
 * Inline rich text (no id) - used within question blocks
 */
export interface InlineRichText {
  type: 'rich_text'
  format: 'md-math-v1'
  value: string
  mediaIds?: string[]
}

/**
 * Stream rich text block (has id)
 */
export interface RichTextBlock {
  id: string
  type: 'rich_text'
  format: 'md-math-v1'
  value: string
  mediaIds?: string[]
}

/**
 * Answer types for different question blocks
 */
export interface TrueFalseOption {
  id: 'true' | 'false'
  value: boolean
  label: InlineRichText
}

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

export interface FreeResponseAnswer {
  acceptedAnswers: string[]
  blanks?: FillBlank[]
}

/**
 * Table block data - used inside QuestionTableBlock
 */
export interface TableBlock {
  solutionFill: boolean
  headers: string[]
  rowsData: string[][]
  answers: Record<string, string> | undefined
  showBorders: boolean
  showHeader: boolean
  columnAlignment?: ('left' | 'center' | 'right')[]
}

/**
 * Question block types
 */
// True/False variant
export interface QuestionSelectTrueFalseBlock {
  id: string
  type: 'question_select'
  variant: 'true_false'
  selectionMode: 'single'
  prompt: InlineRichText
  options?: [
    { id: 'true'; value: true; label: InlineRichText },
    { id: 'false'; value: false; label: InlineRichText },
  ]
  answer: TrueFalseAnswer
  hint?: InlineRichText
  solution?: InlineRichText
  fullSolution?: InlineRichText
  /**
   * Admin opt-in for the per-block drawing notebook. Only when strictly
   * `true` does the "Open notebook" pill render on this block. Field
   * ships from admin PR #409.
   */
  showNotebook?: boolean
  /** Optional sketch shown side-by-side with the question. See Admin PR #461. */
  attachment?: QuestionAttachment
}

// MCQ variant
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

export type QuestionSelectBlock = QuestionSelectTrueFalseBlock | QuestionSelectMcqBlock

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

export type QuestionBlock =
  | QuestionSelectBlock
  | QuestionFreeResponseBlock
  | QuestionTableBlock
  | QuestionProofBlock
  | QuestionMatchingBlock
  | QuestionEquationBlock
  | QuestionAlgebraBlock
  | MarkPointsBlock
  | NumberLineBlock
  | GeometryProofBlock

export interface HtmlBlock {
  id: string
  type: 'html'
  html: string
}

export type ContentBlock =
  RichTextBlock | LatexBlock | HtmlBlock | QuestionBlock | SvgBlock | MediaBlock

/**
 * Help system state per question.
 *
 * Each help button progresses through: idle → field-shown → ai-asked.
 * The `*AiAsked` flags lock the button once the AI has been invoked for
 * that help type, so the student can't keep spamming the same button.
 */
export interface HelpUsageState {
  hintShown: boolean
  hintAiAsked: boolean
  guidingUsed: boolean
  guidingAiAsked: boolean
  solutionUnlocked: boolean
  solutionShown: boolean
  solutionAiAsked: boolean
}

/**
 * Content structure - block-based with questions
 */
export interface ExerciseContentData {
  blocks: ContentBlock[]
}

/**
 * Props for the new block-based exercise renderer
 */
export interface ExerciseRendererProps {
  /**
   * Render output of `getExerciseBlockGroups(exercise)`. Blocks from all
   * groups render sequentially with no visual separator; `sectionIndex` is
   * carried on each group for structural purposes only (e.g. analytics,
   * LLM context) and no longer drives a section header — the per-question
   * Hebrew letter label already conveys the a/b/c grouping.
   */
  groups: ExerciseBlockGroup[]
  mode?: PreviewMode
  showCheckAnswer?: boolean
  className?: string
  /** Pre-resolved media objects keyed by ID, for rendering mediaIds in blocks */
  mediaMap?: Record<string, import('@/infra/types/content').Media>
  /** Exercise number to display in the bubble (defaults to 1) */
  exerciseNumber?: number
  /** Whether to show the exercise number bubble (defaults to false — enable when multiple exercises share a page) */
  showExerciseNumber?: boolean
  /** Lesson ID for analytics and help system */
  lessonId?: string
  /** Exercise ID for analytics and help system */
  exerciseId?: string
  /** Callback when check results change, reporting aggregate correctness */
  onResultsChange?: (results: {
    totalQuestions: number
    checkedCount: number
    correctCount: number
  }) => void
  /**
   * When true (default), `type: 'latex'` blocks are skipped during render.
   * LaTeX blocks remain in stored exercise content as a source-of-truth
   * reference — the script converter inserts parsed structured blocks
   * alongside them — but students should never see the raw LaTeX. Pass
   * `false` only from admin/preview contexts that explicitly want the raw
   * LaTeX visible.
   */
  hideLatexBlocks?: boolean
  /**
   * When true, the renderer hides the per-question help system (hint,
   * guiding question, solution) AND the per-question check button, and
   * renders a single "Check all" button at the bottom of the questions list
   * that grades every question at once. The auto-check on true/false answer
   * selection is also disabled in this mode — nothing is graded until the
   * student explicitly clicks "Check all". Defaults to `false` so existing
   * callers (ExercisesPager, BlocksDocumentLessonView, etc.) behave
   * identically.
   */
  batchCheckMode?: boolean
  /**
   * Only meaningful when `batchCheckMode` is true. When true, the renderer
   * still hides help/per-question check and disables true/false auto-check,
   * but suppresses its own "Check all" button — the parent (e.g. TestViewRenderer)
   * owns a single button that grades every exercise on the page.
   */
  hideBatchCheckButton?: boolean
  /**
   * Only meaningful when `batchCheckMode` is true. Each time this value
   * changes (and is > 0), the renderer runs its batch check. Lets a parent
   * with multiple ExerciseRenderer children trigger every child from one
   * button by bumping the counter.
   */
  checkAllTrigger?: number
  /**
   * Visual variant applied to every QuestionCard the renderer emits.
   * - 'card' (default) — bordered/padded Card wrapper (Interactive + Test).
   * - 'flat' — no Card chrome; questions render inline with the parent's
   *   own visual container. Used by the Chat view to avoid nesting a card
   *   inside a teacher bubble.
   */
  questionCardVariant?: 'card' | 'flat'
  /**
   * Whether to attach the per-question drawing notebook (toggle + inline
   * `AskDrawingCanvas`) to each question block. Defaults to `false`
   * because Check-solution dispatches an `ask-action` CustomEvent that
   * only `ChatInterface` / `ChatLessonRunnerView` listen for — if the
   * caller isn't mounting one of those, the button would silently
   * no-op. Set `true` only when a chat surface is on the page.
   */
  showNotebook?: boolean
  /**
   * Optional `block.id → label` map that overrides the internally-computed
   * question labels. Passed by callers that render a subset of an
   * exercise's groups (e.g. `ExerciseSectionBubble`, which hands the
   * renderer a single group but needs exercise-wide labels — the running
   * counter would otherwise restart at `א` per bubble and untitled multi-
   * question sections would collapse). Superset maps are safe; entries
   * for blocks the renderer doesn't render are ignored.
   */
  questionLabelsOverride?: Map<string, string>
  /**
   * When true, the per-question HelpSystem (hint / guiding / solution
   * buttons + inline hint panel) is suppressed. Used by callers that
   * render their own help affordances outside the renderer — e.g. the
   * chat view's `ExerciseSectionBubble` renders `QuickActionChips`
   * alongside the renderer and doesn't want the colored amber/purple
   * HelpSystem showing up inside each question too. Defaults to `false`
   * so the Interactive tab, Study page, and other non-chat callers keep
   * the full help system.
   */
  hideHelpSystem?: boolean
  /**
   * When true, question label badges render filled with the accent color
   * (`--primary`) instead of the soft tint. The chat view sets it on the
   * walker's current section so the student can see which one is active.
   */
  highlightQuestionLabels?: boolean
  /**
   * When true, a question's sketch `attachment` renders between the prompt
   * and the answer area (prompt → sketch → options / input / table) instead
   * of the authored side-by-side / stacked layout. The chat view turns it on
   * for mobile, where side-by-side collapses to a column and would push the
   * sketch above or below the whole question. Standalone geometry/axis blocks
   * also stack their sketch below the prompt text. Defaults to `false`.
   */
  attachmentAfterPrompt?: boolean
}
