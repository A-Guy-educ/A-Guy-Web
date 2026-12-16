/**
 * Block context → support generation user prompt builder
 *
 * @ai-summary Extracts prompt text, answer text, and options from a ContentBlock into a structured user prompt for the support generation LLM call. ContentBlock is `any`, so each branch casts to its concrete block type. The prompt format must stay compatible with what SUPPORT_GENERATION_PROMPT expects (three keys: hints, solution, fullSolution). Adding a new block type here with a different answer extraction path requires updating the prompt template too.
 */
import { numberLineAnswerKey } from '@/infra/math/numberline/numberline'
import { formatMarkPoints } from '@/infra/math/points/points_marking'
import { formatProofTask } from '@/lib/geometry-engine/format-he'
import {
  isGeometryProof,
  isMarkPointsBlock,
  isNumberLineBlock,
  type ContentBlock,
  type QuestionFreeResponseBlock,
  type QuestionMatchingBlock,
  type QuestionProofBlock,
  type QuestionSelectMcqBlock,
} from '@/infra/types/exercise'

export interface SupportPromptInput {
  block: ContentBlock
  exerciseTitle?: string
  targetFields: ('hints' | 'solution' | 'fullSolution')[]
}

export function buildSupportUserPrompt(input: SupportPromptInput): string {
  const { block, exerciseTitle } = input
  const parts: string[] = []

  if (exerciseTitle) {
    parts.push(`Exercise: "${exerciseTitle}"`)
  }

  parts.push(`Block Type: ${block.type}`)
  if ('variant' in block) {
    parts.push(`Variant: ${(block as { variant: string }).variant}`)
  }

  parts.push('')
  parts.push(`Question: ${extractPromptText(block)}`)
  parts.push('')
  parts.push(`Answer/Correct Response: ${extractAnswerText(block)}`)

  if (hasOptions(block)) {
    parts.push('')
    parts.push(`Options: ${extractOptionsText(block)}`)
  }

  parts.push('')
  parts.push('Return a JSON object with ALL three keys: "hints", "solution", "fullSolution".')

  return parts.join('\n')
}

function extractPromptText(block: ContentBlock): string {
  if ('prompt' in block && block.prompt) {
    return block.prompt.value || '(empty prompt)'
  }
  return '(no prompt)'
}

function extractAnswerText(block: ContentBlock): string {
  if (block.type === 'question_select') {
    if (block.variant === 'true_false') {
      return `Correct: ${block.answer.correctOptionId ?? 'not set'}`
    }
    if (block.variant === 'mcq') {
      const { answer } = block as QuestionSelectMcqBlock
      const correctLabels = answer.correctOptionIds
        .map((id) => {
          const opt = answer.options.find((o) => o.id === id)
          return opt ? opt.content.value : id
        })
        .join(', ')
      return `Correct option(s): ${correctLabels}`
    }
  }

  if (block.type === 'question_free_response') {
    const { blanks } = (block as QuestionFreeResponseBlock).answer
    if (blanks) {
      const filled = blanks
        .map((blank, i) => {
          const choices = blank.choices ? ` (chosen from: ${blank.choices.join(' / ')})` : ''
          return `Blank ${i + 1}: ${blank.acceptedAnswers.join(' or ')}${choices}`
        })
        .join('; ')
      return `Fill in the blanks (each ___ in the question, in order). ${filled}`
    }
    return `Accepted answers: ${block.answer.acceptedAnswers.join(', ')}`
  }

  if (block.type === 'question_table') {
    if (block.table.solutionFill && block.table.answers) {
      const entries = Object.entries(block.table.answers)
        .map(([key, val]) => `Cell [${key}]: ${val}`)
        .join('; ')
      return `Table answers: ${entries}`
    }
    return '(table without solution fill)'
  }

  if (block.type === 'question_proof') {
    const { table } = block as QuestionProofBlock
    const rows = (table?.rowsData ?? [])
      .map((row, ri) => `Row ${ri + 1}: ${row.map((c) => c || '___').join(' | ')}`)
      .join('; ')
    const blanks = Object.entries(table?.answers ?? {})
      .map(
        ([key, val]) =>
          `Cell [${key}]: ${val} (choices: ${(table.options?.[key] ?? []).join(' / ')})`,
      )
      .join('; ')
    return `Proof table (claim | reason): ${rows}. Answers: ${blanks}`
  }

  if (block.type === 'question_matching') {
    const matching = block as QuestionMatchingBlock
    const pairs = matching.correctPairs
      .map((p) => {
        const left = matching.leftColumn.find((o) => o.id === p.optionId)
        const right = matching.rightColumn.find((o) => o.id === p.matchId)
        const leftText = left?.content.value ?? p.optionId
        const rightText = right?.content.value ?? p.matchId
        return `${leftText} -> ${rightText}`
      })
      .join('; ')
    return `Matching pairs: ${pairs}`
  }

  if (isNumberLineBlock(block)) {
    return numberLineAnswerKey(block.axis, block.answer)
  }

  if (isMarkPointsBlock(block)) {
    return `The student marks these points on the coordinate plane: ${formatMarkPoints(block.answer.points)}`
  }

  if (isGeometryProof(block)) {
    return `The student writes a two-column proof (claim and reason) from the drawing. ${formatProofTask(block.geometry.proof)}`
  }

  return '(answer not extractable for this block type)'
}

function hasOptions(block: ContentBlock): boolean {
  return block.type === 'question_select' && block.variant === 'mcq'
}

function extractOptionsText(block: ContentBlock): string {
  if (block.type === 'question_select' && block.variant === 'mcq') {
    return (block as QuestionSelectMcqBlock).answer.options
      .map((opt) => `[${opt.id}] ${opt.content.value}`)
      .join(' | ')
  }
  return ''
}
