/**
 * Exercise content formatter for LLM prompts
 *
 * Formats exercise content into a readable message for the LLM.
 * - Strips solutions and correct answers (prevent leakage)
 * - Includes hints (helps LLM guide student)
 * - Caps output at 2000 characters
 *
 * @ai-summary Strips answer data to prevent LLM from seeing solutions. The 2000-char cap means very long exercises are truncated mid-block — the LLM gets partial context. If the LLM needs full exercise content, this cap must be raised (with cost/latency implications).
 */

import {
  isGeometryProof,
  type LatexBlock,
  type QuestionAxisBlock,
  type QuestionEquationBlock,
  type QuestionFreeResponseBlock,
  type QuestionGeometryBlock,
  type QuestionMatchingBlock,
  type QuestionProofBlock,
  type QuestionSelectMcqBlock,
  type QuestionSelectTrueFalseBlock,
  type QuestionTableBlock,
  type RichTextBlock,
  type SvgBlock,
} from '@/infra/types/exercise'
import { markLabel } from '@/infra/math/points/points_marking'
import { formatProofTask } from '@/lib/geometry-engine/format-he'

export interface MediaItem {
  id: string
  url?: string | null
  filename?: string
  mimeType?: string
  altText?: string
}

const MAX_OUTPUT_LENGTH = 2000
const TRUNCATE_SUFFIX = '...'

const WELCOME_BLOCK_MAX_LENGTH = 400

/**
 * Build a short student-facing welcome message when they open an exercise.
 * Uses the exercise title and the first content block's textual preview, so
 * the chat shows "here's what you're looking at" without calling the LLM.
 * Returns an empty string when there's nothing meaningful to show.
 */
export function formatExerciseWelcomeMessage(
  exerciseTitle: string,
  blocks: Array<{
    id: string
    type: string
    [key: string]: unknown
  }>,
): string {
  const lines: string[] = []
  const trimmedTitle = exerciseTitle?.trim()
  if (trimmedTitle) {
    lines.push(`**${trimmedTitle}**`)
  }

  const firstBlock = blocks?.[0]
  const preview = firstBlock ? extractBlockPreview(firstBlock) : ''
  if (preview) {
    if (lines.length > 0) lines.push('')
    lines.push(preview)
  }

  return lines.join('\n')
}

function extractBlockPreview(block: { type: string; [key: string]: unknown }): string {
  const raw = readBlockText(block)
  if (!raw) return ''
  const collapsed = raw.replace(/\s+/g, ' ').trim()
  return truncateText(collapsed, WELCOME_BLOCK_MAX_LENGTH)
}

function readBlockText(block: { type: string; [key: string]: unknown }): string {
  const asRecord = block as Record<string, unknown>
  const value = asRecord.value
  if (typeof value === 'string' && value.trim()) return value

  const prompt = asRecord.prompt as { value?: unknown } | undefined
  if (prompt && typeof prompt.value === 'string' && prompt.value.trim()) return prompt.value

  const latex = asRecord.latex
  if (typeof latex === 'string' && latex.trim()) return latex

  const altText = asRecord.altText
  if (typeof altText === 'string' && altText.trim()) return altText

  return ''
}

/**
 * Format exercise content blocks into a readable message for the LLM.
 *
 * `maxOutputLength` defaults to the 2000-char cap; callers that need every
 * section of a long exercise (the scroll view) can pass a larger budget.
 */
export function formatExerciseContextMessage(
  exerciseTitle: string,
  blocks: Array<{
    id: string
    type: string
    [key: string]: unknown
  }>,
  mediaMap?: Record<string, MediaItem>,
  maxOutputLength: number = MAX_OUTPUT_LENGTH,
): string {
  const parts: string[] = []

  // Header
  parts.push('[EXERCISE CONTEXT]')
  parts.push(`Exercise: "${exerciseTitle}"`)
  parts.push('')
  parts.push('Content Blocks:')
  parts.push('')

  // Format each block
  let currentLength = parts.join('\n').length
  let blockIndex = 0

  for (const block of blocks) {
    // Check if we're at the limit
    const remaining = maxOutputLength - currentLength
    if (remaining < 50) {
      break
    }

    blockIndex++
    const line = formatBlock(block, blockIndex, mediaMap, remaining)

    if (line) {
      parts.push(line)
      currentLength += line.length + 1 // +1 for newline
    }
  }

  // Footer
  parts.push('')
  parts.push('[END EXERCISE CONTEXT]')

  const result = parts.join('\n')
  return result.length > maxOutputLength
    ? result.substring(0, maxOutputLength - TRUNCATE_SUFFIX.length) + TRUNCATE_SUFFIX
    : result
}

/**
 * Format a single content block into a readable line.
 */
function formatBlock(
  block: {
    id: string
    type: string
    [key: string]: unknown
  },
  index: number,
  mediaMap?: Record<string, MediaItem>,
  maxLength?: number,
): string | null {
  switch (block.type) {
    case 'rich_text':
      return formatRichTextBlock(block as unknown as RichTextBlock, index, maxLength)

    case 'question_select':
      if ((block as unknown as QuestionSelectTrueFalseBlock).variant === 'true_false') {
        return formatTrueFalseBlock(block as unknown as QuestionSelectTrueFalseBlock, index)
      }
      return formatMcqBlock(block as unknown as QuestionSelectMcqBlock, index)

    case 'question_free_response':
      return formatFreeResponseBlock(block as unknown as QuestionFreeResponseBlock, index)

    case 'question_table':
      return formatTableBlock(block as unknown as QuestionTableBlock, index)

    case 'question_proof':
      return formatProofBlock(block as unknown as QuestionProofBlock, index)

    case 'question_equation':
      return formatEquationBlock(block as unknown as QuestionEquationBlock, index)

    case 'latex':
      return formatLatexBlock(block as unknown as LatexBlock, index)

    case 'question_matching':
      return formatMatchingBlock(block as unknown as QuestionMatchingBlock, index)

    case 'svg':
      return formatSvgBlock(block as unknown as SvgBlock, index)

    case 'question_geometry':
      return formatGeometryBlock(block as unknown as QuestionGeometryBlock, index)

    case 'question_axis':
      return formatAxisBlock(block as unknown as QuestionAxisBlock, index)

    default:
      return `${index}. [${block.type}]`
  }
}

function formatRichTextBlock(block: RichTextBlock, index: number, maxLength?: number): string {
  const preview = truncateText(block.value, maxLength ? maxLength - 50 : 150)
  const mediaInfo = block.mediaIds.length > 0 ? ` | Media: ${block.mediaIds.length} item(s)` : ''
  return `${index}. [RichText] ${preview}${mediaInfo}`
}

function formatTrueFalseBlock(block: QuestionSelectTrueFalseBlock, index: number): string {
  const prompt = truncateText(block.prompt.value, 100)
  const options = block.options.map((o) => o.label.value).join(', ')
  const hint = block.hint ? ` | Hint: ${truncateText(block.hint.value, 50)}` : ''
  return `${index}. [Question: True/False] ${prompt} | Options: ${options}${hint}`
}

function formatMcqBlock(block: QuestionSelectMcqBlock, index: number): string {
  const prompt = truncateText(block.prompt.value, 100)
  const options = block.answer.options.map((o) => truncateText(o.content.value, 30)).join(', ')
  const hint = block.hint ? ` | Hint: ${truncateText(block.hint.value, 50)}` : ''
  return `${index}. [Question: MCQ] ${prompt} | Options: ${options}${hint}`
}

function formatFreeResponseBlock(block: QuestionFreeResponseBlock, index: number): string {
  const prompt = truncateText(block.prompt.value, 100)
  const hint = block.hint ? ` | Hint: ${truncateText(block.hint.value, 50)}` : ''
  const blanks = block.answer.blanks
  if (blanks) {
    // The choices are on screen for the student; the answers are not shown.
    const choices = blanks.flatMap((blank, i) =>
      blank.choices ? [`(${i + 1}) ${blank.choices.join(' / ')}`] : [],
    )
    const choiceText = choices.length ? ` | Choices: ${choices.join('; ')}` : ''
    return `${index}. [Question: FillInBlanks] ${prompt} | Blanks: ${blanks.length}${choiceText}${hint}`
  }
  const answerCount = block.answer.acceptedAnswers.length
  return `${index}. [Question: FreeResponse] ${prompt} | Accepted: ${answerCount} answer(s)${hint}`
}

function formatTableBlock(block: QuestionTableBlock, index: number): string {
  const prompt = truncateText(block.prompt.value, 80)
  const rows = block.table.rowsData.length
  const cols = block.table.headers.length
  const hint = block.hint ? ` | Hint: ${truncateText(block.hint.value, 50)}` : ''
  return `${index}. [Question: Table] ${prompt} | ${cols} columns × ${rows} rows${hint}`
}

/**
 * Lists every claim / reason row. Blank cells show their choices but never
 * which one is correct (answers are stripped, like every other block).
 */
function formatProofBlock(block: QuestionProofBlock, index: number): string {
  const prompt = truncateText(block.prompt.value, 80)
  const given = block.given?.value ? ` | Given: ${truncateText(block.given.value, 120)}` : ''
  const rows = block.table.rowsData
    .map((row, ri) => {
      const cells = row.map((cell, ci) => {
        const choices = cell === '' ? block.table.options?.[`${ri}-${ci}`] : undefined
        return choices?.length ? `[blank: ${choices.join(' / ')}]` : cell
      })
      return `${ri + 1}) ${cells.join(' — ')}`
    })
    .join('; ')
  const hint = block.hint ? ` | Hint: ${truncateText(block.hint.value, 50)}` : ''
  return `${index}. [Question: Proof (claim — reason)] ${prompt}${given} | Rows: ${rows}${hint}`
}

/** The equation (or both of a system) and how it is solved; never the solution. */
function formatEquationBlock(block: QuestionEquationBlock, index: number): string {
  const prompt = truncateText(block.prompt.value, 80)
  const equation = `${block.equation.left} = ${block.equation.right}`
  const hint = block.hint ? ` | Hint: ${truncateText(block.hint.value, 50)}` : ''
  if (block.mode === 'system') {
    const method = block.systemMethod ?? 'student picks the method'
    return `${index}. [Question: System of equations] ${prompt} | ${block.source}; ${block.secondSource} | ${method}${hint}`
  }
  const steps = block.mode === 'dynamic' ? 'dynamic steps' : `${block.steps.length} steps`
  return `${index}. [Question: Equation] ${prompt} | ${equation} | ${steps}${hint}`
}

function formatLatexBlock(block: LatexBlock, index: number): string {
  const preview = truncateText(block.latex, 100)
  return `${index}. [LaTeX] ${preview}`
}

function formatMatchingBlock(block: QuestionMatchingBlock, index: number): string {
  const prompt = truncateText(block.prompt.value, 80)
  const leftCount = block.leftColumn.length
  const rightCount = block.rightColumn.length
  const pairs = block.correctPairs.length
  const hint = block.hint ? ` | Hint: ${truncateText(block.hint.value, 50)}` : ''
  return `${index}. [Question: Matching] ${prompt} | ${leftCount} items → ${rightCount} targets | ${pairs} pairs${hint}`
}

function formatSvgBlock(block: SvgBlock, index: number): string {
  const description = block.altText || 'Diagram'
  return `${index}. [SVG] ${description}`
}

function formatGeometryBlock(block: QuestionGeometryBlock, index: number): string {
  const prompt = truncateText(block.prompt.value, 100)
  const hint = block.hint ? ` | Hint: ${truncateText(block.hint.value, 50)}` : ''
  if (isGeometryProof(block)) {
    // What to prove, step by step (claim and reason); no proof, that would give it away.
    return `${index}. [Question: Geometry proof] ${prompt} | ${formatProofTask(block.geometry.proof)}${hint}`
  }
  return `${index}. [Question: Geometry] ${prompt}${hint}`
}

function formatAxisBlock(block: QuestionAxisBlock, index: number): string {
  const prompt = truncateText(block.prompt.value, 100)
  const hint = block.hint ? ` | Hint: ${truncateText(block.hint.value, 50)}` : ''
  if (block.axis.kind === 'numberLine') {
    // The line's ends and the task, without the step: that would give the boxes away.
    const answer = block.answer?.kind === 'numberLine' ? block.answer : null
    const task = answer
      ? ` | Boxes to fill: ${answer.blanks.length} | Numbers to place: ${answer.marks.join(', ') || 'none'}`
      : ''
    return `${index}. [Question: Number line] ${prompt} | From ${block.axis.min} to ${block.axis.max}${task}${hint}`
  }
  if (block.answer?.kind === 'points') {
    // The names only: the coordinates are the answer.
    const names = block.answer.points.map((point, i) => markLabel(point, i)).join(', ')
    return `${index}. [Question: Mark points on axes] ${prompt} | Points to mark: ${names}${hint}`
  }
  return `${index}. [Question: Axis] ${prompt}${hint}`
}

/**
 * Truncate text to a maximum length with ellipsis if needed.
 */
function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text
  }
  return text.substring(0, maxLength - 3) + '...'
}
