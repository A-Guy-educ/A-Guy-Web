/**
 * ExerciseWorksheet
 *
 * Read-only, "printed worksheet" rendering of an exercise's content blocks.
 * Used by the PDF tab of DualModeLessonView so students see the same blocks
 * the Interactive tab edits — but laid out as a static document with no
 * answer inputs, no progress bar, no help system.
 *
 * Accepts `groups` (output of `getExerciseBlockGroups()`) and renders each
 * group's blocks sequentially. Sections aren't visually delimited by a header
 * — each question already carries its own Hebrew letter label, so a section-
 * level header only duplicated it.
 *
 * Behavior per block type:
 *   - rich_text                  -> paragraph
 *   - latex                      -> rendered via LatexBlockRenderer (hideLatexBlocks prop controls visibility)
 *   - svg / media                -> figure
 *   - question_geometry          -> prompt + diagram side-by-side via GraphWithPrompt (unlabeled — companion of a nearby question;
 *                                   labelled when it has goals to prove, printed with the goals and an empty proof table)
 *   - question_axis              -> prompt + diagram side-by-side via GraphWithPrompt (unlabeled — companion of a nearby question;
 *                                   labelled when the student marks points on it, printed without the points)
 *   - question_axis (number line)-> prompt + the line with empty boxes, no placed numbers (labelled when it is a question)
 *   - question_multi_axis        -> prompt above/below grid of diagrams
 *   - question_select(true_false)-> Hebrew label + prompt + bulleted choice list (empty checkboxes)
 *   - question_select(mcq)       -> Hebrew label + prompt + bulleted choice list (empty radios)
 *   - question_free_response     -> Hebrew label + prompt (no answer lines — per issue #1396)
 *   - question_table             -> Hebrew label + prompt + empty table grid
 *   - question_proof             -> Hebrew label + prompt + given + claim/reason table
 *   - question_matching          -> Hebrew label + prompt + two columns of items
 *   - question_equation          -> Hebrew label + prompt + starting equation (a system: both)
 *   - question_algebra           -> Hebrew label + prompt + starting expression
 *
 * Side-by-side diagrams flip based on locale direction: text starts on the
 * reading side (left in LTR, right in RTL) and the diagram sits opposite.
 */

'use client'

import React from 'react'
import { cn } from '@/infra/utils/ui'
import { useLocale } from '@/ui/web/providers/I18n'
import { MediaMapProvider } from '../context/MediaMapContext'
import { RichTextRenderer } from '../blocks/RichTextRenderer'
import { MathMarkdown } from '@/ui/web/shared/MathMarkdown'
import { HtmlBlockRenderer } from '../blocks/HtmlBlockRenderer'
import { SvgRenderer } from '../blocks/SvgRenderer'
import { GeometryRenderer } from '../blocks/GeometryRenderer'
import { containsMathAtom } from '../utils/containsMathAtom'
import type { NumberLineSpecV1 } from '@/infra/contracts/graphics/numberLine.v1'
import { AxisRenderer } from '../blocks/AxisRenderer'
import { NumberLineView } from '../blocks/NumberLineRenderer'
import { GraphWithPrompt } from '../blocks/GraphWithPrompt'
import { MultiAxisRenderer } from '../blocks/MultiAxisRenderer'
import { LatexBlockRenderer } from '../blocks/LatexBlockRenderer'
import { QuestionWithAttachment } from '../blocks/QuestionWithAttachment'
import { renderQuestionAttachment } from '../blocks/renderQuestionAttachment'
import { WorksheetGeometryProofLines, WorksheetProof } from './WorksheetProof'
import { algebraExpressionOf } from '@/infra/math/algebra/algebra_analysis'
import { lineLatex } from '@/infra/math/algebra/algebra_print'
import type { FillBlank } from '@/infra/math/blanks/blanks_match'
import { blankMarkdown } from '@/infra/math/blanks/blanks_prompt'
import { pairLatex, systemPairOf } from '@/infra/math/system/system_source'
import { CUT_BLOCK_ATTR, CopyBlockButton } from '@/ui/web/notebook/RegionCut/CopyBlockButton'
import { getMediaUrl } from '@/infra/utils/getMediaUrl'
import { computeQuestionLabels, isLabelledQuestion } from '@/lib/exercises/computeSectionLabels'
import type { Media } from '@/infra/types/content'
import type {
  ContentBlock,
  ExerciseBlockGroup,
  GraphLayout,
  InlineRichText,
  MediaBlock,
  PlaneAxisBlock,
  QuestionAttachment,
  QuestionAxisBlock,
  QuestionGeometryBlock,
  QuestionFreeResponseBlock,
  QuestionMatchingBlock,
  QuestionEquationBlock,
  QuestionAlgebraBlock,
  QuestionMultiAxisBlock,
  QuestionSelectMcqBlock,
  QuestionSelectTrueFalseBlock,
  QuestionTableBlock,
  QuestionProofBlock,
  RichTextBlock,
  SvgBlock,
} from '@/infra/types/exercise'
import { isGeometryProof } from '@/infra/types/exercise'

interface ExerciseWorksheetProps {
  /**
   * Render output of `getExerciseBlockGroups(exercise)`. Groups are rendered
   * sequentially with no visual separator between them; the per-question
   * Hebrew letter label already covers section-level labeling.
   */
  groups: ExerciseBlockGroup[]
  /** Pre-resolved media map keyed by ID. */
  mediaMap?: Record<string, Media>
  className?: string
  /**
   * When true, LaTeX blocks are hidden (returns null).
   * When false (default), LaTeX blocks are rendered via LatexBlockRenderer.
   * Set to true for backward compatibility with ExerciseRenderer which hides LaTeX.
   */
  hideLatexBlocks?: boolean
}

const EMPTY_MEDIA_MAP: Record<string, Media> = {}

/** Scroll view line spacing: 1.5x the default rich-text line height (1.5). */
export const WORKSHEET_LINE_HEIGHT = 'leading-[2.25]'

export function ExerciseWorksheet({
  groups,
  mediaMap = EMPTY_MEDIA_MAP,
  className,
  hideLatexBlocks = false,
}: ExerciseWorksheetProps) {
  const locale = useLocale()
  const isRtl = locale?.toLowerCase().startsWith('he') ?? false

  // Side-by-side layout: text on the reading-start side, diagram opposite.
  // GraphWithPrompt forces dir='ltr' on its flex container so 'textLeft' /
  // 'textRight' always describe physical position regardless of page direction.
  //   - LTR -> text on the left, diagram on the right -> 'textLeft'
  //   - RTL -> text on the right, diagram on the left -> 'textRight'
  const sideBySideLayout: GraphLayout = isRtl ? 'textRight' : 'textLeft'

  // Section-aware labels keyed by block id — matches ExerciseRenderer's
  // `סעיף X` scheme. Uses the default (interactive) question test so
  // geometry / plain axis diagrams stay unlabeled companions of a nearby
  // question instead of getting their own auto-incremented badge (which
  // legacy per-block worksheet code did, before section collections
  // existed — a `question_geometry` between two `question_select`s
  // would appear as its own `א.` / `ב.` unit in the scroll view).
  const questionLabels = computeQuestionLabels(groups, isRtl)

  return (
    <MediaMapProvider value={mediaMap}>
      <div className={cn('flex flex-col gap-content-gap-lg', className)}>
        {groups.map((group, groupIdx) => {
          const groupNodes: React.ReactNode[] = []
          group.blocks.forEach((block, blockIdx) => {
            const label = questionLabels.get((block as { id?: string }).id ?? '')
            const renderedBlock = renderBlockWithLabel({
              block,
              mediaMap,
              sideBySideLayout,
              isRtl,
              label,
              hideLatexBlocks,
            })
            groupNodes.push(
              <React.Fragment key={getBlockKey(block, blockIdx)}>{renderedBlock}</React.Fragment>,
            )
          })
          // A group is one section (its first question carries the badge), so
          // it is what the section's "copy to notebook" button copies.
          return (
            <div
              key={`group-${groupIdx}`}
              {...{ [CUT_BLOCK_ATTR]: '' }}
              className="flex flex-col gap-content-gap-lg"
            >
              {groupNodes}
            </div>
          )
        })}
      </div>
    </MediaMapProvider>
  )
}

function getBlockKey(block: ContentBlock, index: number): string {
  return 'id' in block && block.id ? block.id : `block_${index}`
}

interface RenderBlockParams {
  block: ContentBlock
  mediaMap: Record<string, Media>
  sideBySideLayout: GraphLayout
  isRtl: boolean
  /** Pre-computed section-aware label (`א`, `ד3`, `א1`, ...). Undefined for non-question blocks or when the block escaped the label map. */
  label: string | undefined
  hideLatexBlocks: boolean
}

/**
 * Renders a block and, when it's a labelled question type, wraps it with the
 * pre-computed section-aware label badge. When the labelled question carries
 * an `attachment` (svg / geometry / axis sketch), the question body is
 * further wrapped in `QuestionWithAttachment` so the sketch renders next to
 * the printed question — matching what the interactive view shows.
 */
function renderBlockWithLabel({
  block,
  mediaMap,
  sideBySideLayout,
  isRtl,
  label,
  hideLatexBlocks,
}: RenderBlockParams): React.ReactNode {
  // The same test `computeQuestionLabels` uses: geometry / plain axis diagrams
  // stay unlabeled companions of a nearby question, matching the interactive
  // view; an axis the student answers on (points, a number line) is its own question.
  if (isLabelledQuestion(block) && label) {
    const inner = renderQuestionWithOptionalAttachment({
      block,
      mediaMap,
      sideBySideLayout,
      hideLatexBlocks,
    })
    return (
      <WorksheetQuestionLabel label={`${label}.`} dir={isRtl ? 'rtl' : 'ltr'}>
        {inner}
      </WorksheetQuestionLabel>
    )
  }

  return renderBlockContent({ block, mediaMap, sideBySideLayout, hideLatexBlocks })
}

/**
 * Wraps the question body in QuestionWithAttachment when the block carries an
 * `attachment` field. Labelled question types (mcq / true-false / free
 * response / table / matching) can attach a sketch that the interactive
 * renderer places side-by-side with the question card — mirror that here so
 * the printed worksheet doesn't silently drop the sketch.
 */
function renderQuestionWithOptionalAttachment({
  block,
  mediaMap,
  sideBySideLayout,
  hideLatexBlocks,
}: Omit<RenderBlockParams, 'isRtl' | 'label'>): React.ReactNode {
  const inner = renderBlockContent({ block, mediaMap, sideBySideLayout, hideLatexBlocks })
  const attachment = (block as ContentBlock & { attachment?: QuestionAttachment }).attachment
  if (!attachment) return inner
  return (
    <QuestionWithAttachment
      layout={attachment.layout}
      question={inner}
      attachment={renderQuestionAttachment(block.id, attachment)}
    />
  )
}

/** Renders the content of a single block (no label) */
function renderBlockContent({
  block,
  mediaMap,
  sideBySideLayout,
  hideLatexBlocks,
}: Omit<RenderBlockParams, 'isRtl' | 'label'>): React.ReactNode {
  if (block.type === 'latex') {
    if (hideLatexBlocks) return null
    return <LatexBlockRenderer block={block as import('@/infra/types/exercise').LatexBlock} />
  }

  if (block.type === 'rich_text') {
    return (
      <div className="prose prose-slate dark:prose-invert max-w-none text-foreground leading-relaxed">
        <RichTextRenderer
          block={block as RichTextBlock}
          lineHeightClassName={WORKSHEET_LINE_HEIGHT}
        />
      </div>
    )
  }

  if (block.type === 'html') {
    return (
      <div className="prose prose-slate dark:prose-invert max-w-none text-foreground leading-relaxed">
        <HtmlBlockRenderer block={block} />
      </div>
    )
  }

  if (block.type === 'svg') {
    const svgBlock = block as SvgBlock
    return (
      <figure className="my-2 flex justify-center">
        <SvgRenderer block={svgBlock} displaySize={svgBlock.displaySize} />
      </figure>
    )
  }

  if (block.type === 'media') {
    return <WorksheetMedia block={block as MediaBlock} mediaMap={mediaMap} />
  }

  if (block.type === 'question_geometry') {
    const b = block as QuestionGeometryBlock
    const { canvas } = b.geometry
    // Guard against zero/invalid dimensions
    const aspectRatio =
      canvas?.width && canvas?.height && canvas.height > 0
        ? canvas.width / canvas.height
        : undefined
    const layout = pickGraphLayout(b.layout, sideBySideLayout, aspectRatio)
    const drawing = (
      <GraphWithPrompt
        blockId={b.id}
        layout={layout}
        prompt={b.prompt}
        worksheetLayout={{ sideContentAspectRatio: aspectRatio, proportions: '50-50' }}
      >
        <div className="my-4">
          <GeometryRenderer blockId={b.id} spec={b.geometry} displaySize={b.displaySize} />
        </div>
      </GraphWithPrompt>
    )
    if (!isGeometryProof(b)) return drawing
    return (
      <div className="flex flex-col gap-content-gap-xs">
        {drawing}
        <WorksheetGeometryProofLines block={b} />
      </div>
    )
  }

  if (block.type === 'question_axis' && (block as QuestionAxisBlock).axis.kind === 'numberLine') {
    const b = block as QuestionAxisBlock & { axis: NumberLineSpecV1 }
    // Empty boxes under the ticks to fill in; the numbers to place are in the prompt.
    const boxes = b.answer?.kind === 'numberLine' ? b.answer.blanks : undefined
    return (
      <GraphWithPrompt
        blockId={b.id}
        layout={b.layout === 'textBelow' ? 'textBelow' : 'textAbove'}
        prompt={b.prompt}
      >
        <div className="my-4">
          <NumberLineView spec={b.axis} boxes={boxes} />
        </div>
      </GraphWithPrompt>
    )
  }

  if (block.type === 'question_axis') {
    const b = block as PlaneAxisBlock
    // AxisRenderer renders an approximately square/landscape board. Aspect 1.5
    // is below the 5/3 wrap threshold so the axis stays side-by-side, matching
    // geometry's default 600×400 canvas behavior.
    const axisAspectRatio = 1.5
    const layout = pickGraphLayout(b.layout, sideBySideLayout, axisAspectRatio)
    return (
      <GraphWithPrompt
        blockId={b.id}
        layout={layout}
        prompt={b.prompt}
        worksheetLayout={{ sideContentAspectRatio: axisAspectRatio, proportions: '50-50' }}
      >
        <div className="my-4">
          <AxisRenderer blockId={b.id} spec={b.axis} displaySize={b.displaySize} />
        </div>
      </GraphWithPrompt>
    )
  }

  if (block.type === 'question_multi_axis') {
    const b = block as QuestionMultiAxisBlock
    return (
      <MultiAxisRenderer
        blockId={b.id}
        graphs={b.graphs}
        prompt={b.prompt}
        textPosition={b.textPosition ?? 'above'}
        columnsPerRow={b.columnsPerRow}
      />
    )
  }

  if (block.type === 'question_select') {
    if (block.variant === 'true_false') {
      return <WorksheetTrueFalse block={block as QuestionSelectTrueFalseBlock} />
    }
    return <WorksheetMcq block={block as QuestionSelectMcqBlock} />
  }

  if (block.type === 'question_free_response') {
    return <WorksheetFreeResponse block={block as QuestionFreeResponseBlock} />
  }

  if (block.type === 'question_table') {
    return <WorksheetTable block={block as QuestionTableBlock} />
  }

  if (block.type === 'question_proof') {
    return <WorksheetProof block={block as QuestionProofBlock} />
  }

  if (block.type === 'question_matching') {
    return <WorksheetMatching block={block as QuestionMatchingBlock} />
  }

  if (block.type === 'question_equation') {
    return <WorksheetEquation block={block as QuestionEquationBlock} />
  }

  if (block.type === 'question_algebra') {
    return <WorksheetAlgebra block={block as QuestionAlgebraBlock} />
  }

  return null
}

interface WorksheetQuestionLabelProps {
  label: string
  dir: 'ltr' | 'rtl'
  children?: React.ReactNode
}

function WorksheetQuestionLabel({ label, dir, children }: WorksheetQuestionLabelProps) {
  // The flex container inherits dir from the page (rtl in Hebrew), which already
  // reverses visual order of children. Don't add flex-row-reverse — that would
  // cancel the RTL reversal and put the badge on the wrong side.
  // DOM order is [badge, children]:
  //   - LTR: badge on the left, children on the right
  //   - RTL: badge on the right, children on the left (inherited dir flips it)
  // dir is intentionally NOT set on the wrapper — that lets the document's
  // inherited dir drive visual reversal, and avoids shadowing inner
  // GraphWithPrompt containers that downstream tests query by [dir="ltr"].
  // The badge marks a section, so its copy button sits here; it copies the
  // whole group around it and only renders inside the lesson notebook pane.
  return (
    <div
      className={cn(
        'w-full flex items-start justify-start gap-content-gap-xs',
        dir === 'rtl' ? 'text-right' : 'text-left',
      )}
    >
      <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-primary/10 border border-primary/20 shrink-0">
        <span className="font-extrabold text-body-sm text-primary">{label}</span>
      </div>
      {/* flex-1 + min-w-0 makes children fill the remaining row width so the
          inner GraphWithPrompt 50/50 split lands on real pixels instead of
          collapsing to natural content width. */}
      <div className="flex-1 min-w-0">{children}</div>
      <CopyBlockButton compact />
    </div>
  )
}

/**
 * 3/5 wrap rule: side content stacks below the prompt only when it is
 * wider than 5:3 (aspect ratio > 5/3 ≈ 1.667). Square or portrait content
 * stays side-by-side. The default 600×400 canvas (1.5) is intentionally
 * below the threshold so the common case is side-by-side.
 */
const WRAP_ASPECT_THRESHOLD = 5 / 3

function pickGraphLayout(
  stored: GraphLayout | undefined,
  fallback: GraphLayout,
  aspectRatio?: number,
): GraphLayout {
  // Honour the author's explicit vertical choice as-is.
  if (stored === 'textAbove' || stored === 'textBelow') return stored

  const shouldWrap = aspectRatio !== undefined && aspectRatio > WRAP_ASPECT_THRESHOLD

  if (stored === 'textLeft') {
    return shouldWrap ? 'textBelow' : 'textLeft'
  }
  if (stored === 'textRight') {
    return shouldWrap ? 'textAbove' : 'textRight'
  }

  // No stored layout — use locale fallback, applying the wrap rule
  if (shouldWrap) {
    return fallback === 'textLeft' ? 'textBelow' : 'textAbove'
  }
  return fallback
}

function PromptText({ prompt }: { prompt: InlineRichText | undefined }) {
  if (!prompt || !prompt.value || !prompt.value.trim()) return null
  const block: RichTextBlock = {
    id: 'prompt',
    type: 'rich_text',
    format: prompt.format,
    value: prompt.value,
    mediaIds: prompt.mediaIds ?? [],
  }
  return (
    <div className="prose prose-slate dark:prose-invert max-w-none text-foreground leading-relaxed">
      <RichTextRenderer block={block} lineHeightClassName={WORKSHEET_LINE_HEIGHT} />
    </div>
  )
}

function ChoiceLabel({ content }: { content: InlineRichText }) {
  const block: RichTextBlock = {
    id: 'choice',
    type: 'rich_text',
    format: content.format,
    value: content.value,
    mediaIds: content.mediaIds ?? [],
  }
  return (
    <div className="prose prose-slate dark:prose-invert max-w-none flex-1 text-foreground leading-relaxed prose-p:my-0">
      <RichTextRenderer block={block} lineHeightClassName={WORKSHEET_LINE_HEIGHT} />
    </div>
  )
}

function WorksheetTrueFalse({ block }: { block: QuestionSelectTrueFalseBlock }) {
  return (
    <div className="flex flex-col gap-content-gap-xs">
      <PromptText prompt={block.prompt} />
      <ul className="flex flex-col gap-1.5 ps-6 list-none">
        {block.options.map((opt) => (
          <li key={opt.id} className="flex items-start gap-content-gap-xs">
            <span
              aria-hidden
              className="mt-1 inline-block h-3.5 w-3.5 flex-shrink-0 rounded-sm border border-foreground/60"
            />
            <ChoiceLabel content={opt.label} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function WorksheetMcq({ block }: { block: QuestionSelectMcqBlock }) {
  const isMulti = block.selectionMode === 'multiple'
  // When any option carries a math atom, each option gets its own vertical
  // padding so the KaTeX glyph has breathing room above and below. The
  // ul-level `gap` turned out NOT to be the right lever on the scroll view
  // — once each item's content jumps past the gap height, a bigger gap
  // value didn't visually register. Per-item padding does.
  const anyOptionContainsMath = block.answer.options.some((opt) =>
    containsMathAtom(opt.content.value),
  )
  return (
    <div className="flex flex-col gap-content-gap-xs">
      <PromptText prompt={block.prompt} />
      <ul className="flex flex-col gap-1.5 ps-6 list-none">
        {block.answer.options.map((opt) => (
          <li
            key={opt.id}
            className={cn(
              'flex items-start gap-content-gap-xs',
              anyOptionContainsMath && 'py-content-gap-sm',
            )}
          >
            <span
              aria-hidden
              className={cn(
                'mt-1 inline-block h-3.5 w-3.5 flex-shrink-0 border border-foreground/60',
                isMulti ? 'rounded-sm' : 'rounded-full',
              )}
            />
            <ChoiceLabel content={opt.content} />
          </li>
        ))}
      </ul>
    </div>
  )
}

/** A blank on paper: a line, with its choices after it when it has some. */
const printedBlank = (blank: FillBlank | undefined) => {
  const line = String.raw`\_\_\_\_\_\_`
  return blank?.choices ? `${line} (${blank.choices.join(' / ')})` : line
}

function WorksheetFreeResponse({ block }: { block: QuestionFreeResponseBlock }) {
  const blanks = block.answer.blanks
  const prompt = blanks
    ? {
        ...block.prompt,
        value: blankMarkdown(block.prompt.value, (index) => printedBlank(blanks[index])),
      }
    : block.prompt
  return (
    <div className="flex flex-col gap-3">
      <PromptText prompt={prompt} />
      {/* Answer lines removed per issue #1396 — solutions appear in a collected section at the end of the document */}
    </div>
  )
}

function WorksheetEquation({ block }: { block: QuestionEquationBlock }) {
  const { left, right } = block.equation
  // A system prints both equations under one brace.
  const pair = block.mode === 'system' ? systemPairOf(block) : null
  return (
    <div className="flex flex-col gap-3">
      <PromptText prompt={block.prompt} />
      <LatexBlockRenderer
        block={{
          id: block.id,
          type: 'latex',
          latex: pair ? pairLatex(pair, false) : `${left} = ${right}`,
          renderMode: 'block',
        }}
      />
    </div>
  )
}

function WorksheetAlgebra({ block }: { block: QuestionAlgebraBlock }) {
  const start = algebraExpressionOf(block)
  return (
    <div className="flex flex-col gap-3">
      <PromptText prompt={block.prompt} />
      <LatexBlockRenderer
        block={{
          id: block.id,
          type: 'latex',
          latex: start ? lineLatex(start, block.technique) : block.source,
          renderMode: 'block',
        }}
      />
    </div>
  )
}

const ALIGN_CLASS: Record<'left' | 'center' | 'right', string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

function WorksheetTable({ block }: { block: QuestionTableBlock }) {
  const locale = useLocale()
  const isRtl = locale?.toLowerCase().startsWith('he') ?? false

  // 3/5 wrap heuristic for tables: column count as proxy for aspect ratio.
  // <= 4 columns -> table is narrow enough to fit side-by-side at 40% / 25rem cap.
  // > 4 columns -> table too wide -> stack vertically.
  const isNarrowTable = block.table.headers.length <= 4
  const table = <WorksheetTableGrid table={block.table} dir={isRtl ? 'rtl' : undefined} />

  return (
    <div className="flex flex-col gap-content-gap-xs">
      {isNarrowTable ? (
        // Side-by-side: 60/40, mobile stacks prompt-first.
        // Always LTR for the layout container so side-by-side is consistent.
        <div className="flex flex-col sm:flex-row gap-content-gap" dir="ltr">
          {/* Prompt first on mobile (sm:order-first), full width on mobile */}
          <div className="flex-[3] sm:order-first min-h-[60px]">
            <PromptText prompt={block.prompt} />
          </div>
          {/* Table on the right (mobile: full width below) */}
          <div className="flex-[2] max-w-[25rem]">{table}</div>
        </div>
      ) : (
        // Stacked: prompt above, table below
        <div className="flex flex-col gap-content-gap-xs">
          <PromptText prompt={block.prompt} />
          {table}
        </div>
      )}
    </div>
  )
}

function WorksheetTableGrid({ table, dir }: { table: QuestionTableBlock['table']; dir?: 'rtl' }) {
  const { headers, rowsData, showBorders, showHeader, columnAlignment } = table
  const alignClass = (i: number) => ALIGN_CLASS[columnAlignment?.[i] ?? 'center']
  const cellBase = showBorders ? 'border border-foreground/40 px-3 py-2' : 'px-3 py-2'

  // Cells hold markdown + $...$ LaTeX (same content the interactive
  // ExerciseTable renders), so they go through MathMarkdown, not raw text.
  return (
    <table className="w-full table-fixed border-collapse text-body-sm" dir={dir}>
      {showHeader && headers.length > 0 && (
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} className={cn(cellBase, 'bg-muted font-semibold', alignClass(i))}>
                <MathMarkdown content={h} />
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rowsData.map((row, ri) => (
          <tr key={ri}>
            {row.map((cell, ci) => (
              <td key={ci} className={cn(cellBase, 'overflow-x-auto', alignClass(ci))}>
                {cell ? <MathMarkdown content={cell} /> : <span className="block min-h-[1.5em]" />}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function WorksheetMatching({ block }: { block: QuestionMatchingBlock }) {
  return (
    <div className="flex flex-col gap-3">
      <PromptText prompt={block.prompt} />
      <div className="grid grid-cols-2 gap-x-8 gap-y-2">
        <ul className="flex flex-col gap-1.5 list-none">
          {block.leftColumn.map((opt) => (
            <li key={opt.id} className="rounded border border-foreground/30 px-3 py-2">
              <ChoiceLabel content={opt.content} />
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-1.5 list-none">
          {block.rightColumn.map((opt) => (
            <li key={opt.id} className="rounded border border-foreground/30 px-3 py-2">
              <ChoiceLabel content={opt.content} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function WorksheetMedia({
  block,
  mediaMap,
}: {
  block: MediaBlock
  mediaMap: Record<string, Media>
}) {
  const media = mediaMap[block.mediaId]
  if (!media) return null
  const isVideo = media.mimeType?.startsWith('video/')
  if (isVideo) {
    // PDF view stays static — render a placeholder that says "Video".
    return (
      <figure className="my-2 rounded-md border border-dashed border-foreground/40 px-4 py-3 text-center text-body-sm text-muted-foreground">
        🎬 {media.filename ?? 'Video'}
      </figure>
    )
  }
  const src = getMediaUrl(media.url)
  return (
    <figure className="my-2 flex justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={media.alt || media.filename || ''}
        className="max-h-96 w-auto max-w-full object-contain"
      />
    </figure>
  )
}
