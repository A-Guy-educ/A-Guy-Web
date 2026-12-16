/**
 * Answer Checking Utilities
 * Logic for checking user answers against correct answers
 */

import {
  isGeometryProof,
  isMarkPointsBlock,
  isNumberLineBlock,
  type QuestionBlock,
  type QuestionFreeResponseBlock,
  type QuestionMatchingBlock,
  type SvgBlock,
  type UserAnswer,
  type CheckResult,
} from '../types'
import {
  isGuestTrialMode,
  recordGuestAnswerChecked,
} from '@/client/state/learningState/guestTrialMode'
import { localMatch } from '@/lib/answer-validation/local-match'

import type { QuestionAttemptContext } from './questionAttemptReporter'
import { isAlgebraSolved, readAlgebraSteps } from './algebraAnswer'
import { checkBlankAnswer } from './blanksAnswer'
import { isEquationSolved } from './equationAnswer'
import { isGeometryProofSolved, replayProofAnswer } from './geometryProofAnswer'
import { checkNumberLineAnswer } from './numberLineAnswer'
import { checkMarkedPoints } from './pointsAnswer'
import { isSystemSolved, readSystemAnswer } from './systemAnswer'
import { validateTableAnswers } from './tableValidation'

export interface AnswerErrorMessages {
  invalidAnswerType: string
  selectTrueFalse: string
  noCorrectAnswer: string
  selectAnAnswer: string
  enterAnAnswer: string
  unknownVariant: string
  validationFailed: string
  validationError: string
  connectionError: string
}

/**
 * Check if a user's answer is correct for a given question
 */
export async function checkQuestionAnswer(
  question: QuestionBlock,
  answer: UserAnswer,
  messages: AnswerErrorMessages,
  attemptContext?: QuestionAttemptContext,
): Promise<CheckResult> {
  switch (question.type) {
    case 'question_select': {
      if (question.variant === 'true_false') {
        if (answer.type !== 'true_false') {
          return { isCorrect: false, message: messages.invalidAnswerType }
        }
        if (answer.value === null || answer.value === undefined) {
          return { isCorrect: false, message: messages.selectTrueFalse }
        }
        if (!question.answer.correctOptionId) {
          return { isCorrect: false, message: messages.noCorrectAnswer }
        }
        const userOptionId = answer.value ? 'true' : 'false'
        return {
          isCorrect: userOptionId === question.answer.correctOptionId,
        }
      } else if (question.variant === 'mcq') {
        if (answer.type !== 'mcq') {
          return { isCorrect: false, message: messages.invalidAnswerType }
        }
        if (answer.selectedIds.length === 0) {
          return { isCorrect: false, message: messages.selectAnAnswer }
        }
        const userIds = [...answer.selectedIds].sort()
        const correctIds = [...question.answer.correctOptionIds].sort()
        const isCorrect =
          userIds.length === correctIds.length && userIds.every((id, idx) => id === correctIds[idx])
        return { isCorrect }
      }
      return { isCorrect: false, message: messages.unknownVariant }
    }

    case 'question_free_response': {
      // Fill-in blanks are graded here, never by validate-answer or the guest matcher.
      if (question.answer.blanks) {
        return checkBlankAnswer(question.answer.blanks, answer, messages.enterAnAnswer)
      }
      if (answer.type !== 'free_response') {
        return { isCorrect: false, message: messages.invalidAnswerType }
      }
      const userValue = answer.value.trim()
      if (userValue === '') {
        return { isCorrect: false, message: messages.enterAnAnswer }
      }

      if (isGuestTrialMode()) return gradeGuestFreeResponse(question, userValue)
      return validateFreeResponseOnServer(question, userValue, messages, attemptContext)
    }

    case 'question_table':
      // Table validation is handled client-side in TableQuestion component
      return { isCorrect: false, message: messages.invalidAnswerType }

    case 'question_proof': {
      // Interactive mode grades inside ProofQuestion; this path serves batch
      // "check all", which has no component callback. Same grader either way.
      if (answer.type !== 'table') return { isCorrect: false, message: messages.invalidAnswerType }
      return {
        isCorrect: validateTableAnswers(answer.cellValues, question.table.answers).allCorrect,
      }
    }

    case 'question_matching': {
      if (answer.type !== 'matching') {
        return { isCorrect: false, message: messages.invalidAnswerType }
      }
      if (answer.connections.length === 0) {
        return { isCorrect: false, message: messages.selectAnAnswer }
      }
      return validateMatchingAnswer(question as QuestionMatchingBlock, answer.connections)
    }

    case 'question_equation': {
      if (question.mode === 'system') {
        if (answer.type !== 'system') {
          return { isCorrect: false, message: messages.invalidAnswerType }
        }
        if (readSystemAnswer(answer).moves.length === 0) {
          return { isCorrect: false, message: messages.selectAnAnswer }
        }
        return { isCorrect: isSystemSolved(question, answer) }
      }
      if (answer.type !== 'equation') {
        return { isCorrect: false, message: messages.invalidAnswerType }
      }
      if (answer.completedSteps === 0) {
        return { isCorrect: false, message: messages.selectAnAnswer }
      }
      return { isCorrect: isEquationSolved(question, answer) }
    }

    case 'question_algebra': {
      if (answer.type !== 'algebra') {
        return { isCorrect: false, message: messages.invalidAnswerType }
      }
      if (readAlgebraSteps(answer).length === 0) {
        return { isCorrect: false, message: messages.selectAnAnswer }
      }
      return { isCorrect: isAlgebraSolved(question, answer) }
    }

    case 'question_axis':
      if (isNumberLineBlock(question)) {
        return checkNumberLineAnswer(question, answer, messages.enterAnAnswer)
      }
      if (!isMarkPointsBlock(question)) {
        return { isCorrect: false, message: messages.invalidAnswerType }
      }
      return checkMarkedPoints(question, answer, messages.selectAnAnswer)

    case 'question_geometry': {
      // Interactive mode grades each step as it is added; this path serves batch "check all".
      if (answer.type !== 'geometryProof') {
        return { isCorrect: false, message: messages.invalidAnswerType }
      }
      if (replayProofAnswer(question, answer).steps.length === 0) {
        return { isCorrect: false, message: messages.selectAnAnswer }
      }
      return { isCorrect: isGeometryProofSolved(question, answer) }
    }
  }
}

/**
 * True when an answer change is graded on the spot, without a Check button
 */
export function isAutoGradedAnswer(question: QuestionBlock, answer: UserAnswer): boolean {
  if (question.type === 'question_equation') {
    if (question.mode === 'system') return isSystemSolved(question, answer)
    return answer.type === 'equation' && isEquationSolved(question, answer)
  }
  if (question.type === 'question_algebra') return isAlgebraSolved(question, answer)
  if (isGeometryProof(question)) return isGeometryProofSolved(question, answer)
  return (
    question.type === 'question_select' && answer.type === 'true_false' && answer.value !== null
  )
}

/**
 * Validate matching answer by comparing user connections to correct pairs
 */
function validateMatchingAnswer(
  question: QuestionMatchingBlock,
  connections: Array<{ leftId: string; rightId: string }>,
): CheckResult {
  const correctPairs = question.correctPairs
  const userPairSet = new Set(connections.map((c) => `${c.leftId}:${c.rightId}`))
  const correctPairSet = new Set(correctPairs.map((p) => `${p.optionId}:${p.matchId}`))

  if (userPairSet.size === correctPairSet.size) {
    let allMatch = true
    for (const pair of userPairSet) {
      if (!correctPairSet.has(pair)) {
        allMatch = false
        break
      }
    }
    if (allMatch) return { isCorrect: true }
  }

  let correctCount = 0
  for (const pair of userPairSet) {
    if (correctPairSet.has(pair)) correctCount++
  }

  return {
    isCorrect: false,
    message: `${correctCount}/${correctPairs.length}`,
  }
}

/**
 * Validate free-response answer via server endpoint (DB normalization + LLM fallback).
 *
 * Exported so the Chat view's native path (ChatFreeResponseBubble) can share
 * the same validation pipeline instead of duplicating a fetch + body shape.
 * Both callers hit `/api/exercises/validate-answer`, which enforces the chat
 * quota before the LLM call — a quota-exhausted student triggers a 429 and
 * the caller is expected to fall back to self-compare (Task 4) rather than
 * surface a raw error.
 *
 * `attemptContext` (lesson + exercise ids) lets the server record the verdict
 * for the teacher dashboard; without it the answer is graded but not stored.
 */
export async function validateFreeResponseOnServer(
  question: QuestionFreeResponseBlock,
  studentAnswer: string,
  messages: AnswerErrorMessages,
  attemptContext?: QuestionAttemptContext,
): Promise<CheckResult> {
  try {
    const response = await fetch('/api/exercises/validate-answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionId: question.id,
        questionText: question.prompt.value,
        acceptedAnswers: question.answer.acceptedAnswers,
        studentAnswer,
        solution: question.solution?.value || undefined,
        questionType: question.type,
        lessonId: attemptContext?.lessonId || undefined,
        exerciseId: attemptContext?.exerciseId || undefined,
      }),
    })

    if (!response.ok) {
      return { isCorrect: false, message: messages.validationFailed }
    }

    const result = await response.json()

    if (!result.success) {
      return { isCorrect: false, message: result.error || messages.validationError }
    }

    return { isCorrect: result.data.isCorrect }
  } catch {
    return { isCorrect: false, message: messages.connectionError }
  }
}

/**
 * Free-response check for a guest trial: validate-answer needs sign-in, so the
 * answer is matched in the browser against the accepted answers only — no AI
 * fallback, so a correct answer written differently may be marked wrong.
 * Records the guest funnel's first checked answer (validate-answer isn't
 * there to record it).
 */
export function gradeGuestFreeResponse(
  question: QuestionFreeResponseBlock,
  studentAnswer: string,
): CheckResult {
  recordGuestAnswerChecked()
  return { isCorrect: localMatch(studentAnswer, question.answer.acceptedAnswers).matched }
}

/**
 * Check SVG hotspot answer (standalone — not part of QuestionBlock flow)
 */
export function checkSvgAnswer(
  block: SvgBlock,
  selectedHotspotIds: string[],
  messages: AnswerErrorMessages,
): CheckResult {
  if (!block.correctHotspotIds || block.correctHotspotIds.length === 0) {
    return { isCorrect: false, message: messages.noCorrectAnswer }
  }
  if (selectedHotspotIds.length === 0) {
    return { isCorrect: false, message: messages.selectAnAnswer }
  }

  const correctSet = new Set(block.correctHotspotIds)
  const userSet = new Set(selectedHotspotIds)

  if (correctSet.size !== userSet.size) return { isCorrect: false }
  for (const id of userSet) {
    if (!correctSet.has(id)) return { isCorrect: false }
  }
  return { isCorrect: true }
}

/**
 * Get initial SVG answer state
 */
export function getInitialSvgAnswer(): UserAnswer {
  return { type: 'svg', selectedHotspotIds: [] }
}

/**
 * Get initial answer state for a question
 */
export function getInitialAnswer(question: QuestionBlock): UserAnswer {
  switch (question.type) {
    case 'question_select':
      if (question.variant === 'true_false') {
        return { type: 'true_false', value: null }
      } else if (question.variant === 'mcq') {
        return { type: 'mcq', selectedIds: [] }
      }
      return { type: 'true_false', value: null } // fallback
    case 'question_free_response':
      return question.answer.blanks
        ? { type: 'blanks', values: question.answer.blanks.map(() => '') }
        : { type: 'free_response', value: '' }
    case 'question_table':
    case 'question_proof':
      return { type: 'table', cellValues: {} }
    case 'question_matching':
      return { type: 'matching', connections: [] }
    case 'question_equation':
      return question.mode === 'system'
        ? { type: 'system', method: null, moves: [] }
        : { type: 'equation', completedSteps: 0 }
    case 'question_algebra':
      return { type: 'algebra', steps: [] }
    case 'question_axis':
      if (isNumberLineBlock(question)) {
        return {
          type: 'numberLine',
          values: question.answer.blanks.map(() => ''),
          marks: question.answer.marks.map(() => null),
        }
      }
      return { type: 'points', points: question.answer.points.map(() => null) }
    case 'question_geometry':
      return { type: 'geometryProof', steps: [] }
  }
}
