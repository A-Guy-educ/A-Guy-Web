/**
 * Exercise Renderer - Block-Based
 * Renders exercises with mixed content and question blocks
 * Each question block has its own answer UI
 */

'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/infra/utils/ui'
import { useTranslations, useLocale } from '@/ui/web/providers/I18n'
import { Button } from '@/ui/web/components/button'
import { Card } from '@/ui/web/components/card'
import { CheckCircle2, Loader2, XCircle } from 'lucide-react'
import type {
  ExerciseRendererProps,
  ContentBlock,
  QuestionAttachment,
  QuestionBlock,
  QuestionSelectTrueFalseBlock,
  QuestionSelectMcqBlock,
  QuestionFreeResponseBlock,
  QuestionTableBlock,
  QuestionProofBlock,
  QuestionMatchingBlock,
  QuestionEquationBlock,
  QuestionAlgebraBlock,
  SvgBlock,
  MediaBlock,
  UserAnswer,
  CheckResult,
} from '../types'
import {
  isAxisQuestion,
  isDrawingQuestion,
  isGeometryProof,
  isMarkPointsBlock,
  isNumberLineBlock,
} from '../types'
import type { GeometrySpecV1, AxisSpecV1 } from '@/infra/contracts'
import type { NumberLineSpecV1 } from '@/infra/contracts/graphics/numberLine.v1'
import type { DisplaySize } from '../blocks/AxisRenderer'
import { FadeIn } from '@/ui/web/components/motion'
import { Confetti } from '@/ui/web/components/confetti'
import { Progress } from '@/ui/web/components/progress'
import { Sparkles } from 'lucide-react'
import { HtmlBlockRenderer } from '../blocks/HtmlBlockRenderer'
import { RichTextRenderer } from '../blocks/RichTextRenderer'
import { SvgRenderer } from '../blocks/SvgRenderer'
import { GeometryRenderer } from '../blocks/GeometryRenderer'
import { AxisRenderer } from '../blocks/AxisRenderer'
import { NumberLineView } from '../blocks/NumberLineRenderer'
import { GraphWithPrompt } from '../blocks/GraphWithPrompt'
import { QuestionWithAttachment } from '../blocks/QuestionWithAttachment'
import { renderQuestionAttachment } from '../blocks/renderQuestionAttachment'
import { LatexBlockRenderer } from '../blocks/LatexBlockRenderer'
import { MultiAxisRenderer } from '../blocks/MultiAxisRenderer'
import { TrueFalseQuestion } from '../questions/TrueFalseQuestion'
import { McqQuestion } from '../questions/McqQuestion'
import { FillBlanksQuestion } from '../questions/FillBlanksQuestion'
import { FreeResponseQuestion } from '../questions/FreeResponseQuestion'
import { TableQuestion } from '../questions/TableQuestion'
import { ProofQuestion } from '../questions/ProofQuestion'
import { MatchingQuestion } from '../questions/MatchingQuestion'
import { EquationQuestion } from '../questions/EquationQuestion'
import { AlgebraQuestion } from '../questions/AlgebraQuestion'
import { AxisPointsQuestion } from '../questions/AxisPointsQuestion'
import { GeometryProofQuestion } from '../questions/GeometryProofQuestion'
import { NumberLineQuestion } from '../questions/NumberLineQuestion'
import { QuestionCard } from '../components/QuestionCard'
import { HelpSystem } from '../components/HelpSystem'
import { useHelpSystem } from '../hooks/useHelpSystem'
import {
  checkQuestionAnswer,
  getInitialAnswer,
  isAutoGradedAnswer,
  checkSvgAnswer,
  getInitialSvgAnswer,
  type AnswerErrorMessages,
} from '../utils/answerChecking'
import { readExerciseState, writeExerciseState } from '../utils/exerciseStateStorage'
import { isClientGradedSubmission, reportQuestionAttempt } from '../utils/questionAttemptReporter'
import { formatEquationAnswer } from '../utils/equationAnswer'
import { formatAlgebraAnswer } from '../utils/algebraAnswer'
import { geometryProofTutorContext } from '../utils/geometryProofAnswer'
import { formatBlanksAnswer } from '../utils/blanksAnswer'
import { formatSystemAnswer } from '../utils/systemAnswer'
import { formatMarkedPoints } from '../utils/pointsAnswer'
import { formatNumberLineAnswer } from '../utils/numberLineAnswer'
import { MediaMapProvider } from '../context/MediaMapContext'
import { VideoPlayer } from '../components/VideoPlayer'
import { getMediaUrl } from '@/infra/utils/getMediaUrl'
import { computeQuestionLabels } from '@/lib/exercises/computeSectionLabels'
import { useIndependenceLevel } from '@/client/hooks/useIndependenceLevel'

/**
 * Format student's answer as readable text for AI context
 */
function formatStudentAnswer(question: QuestionBlock, answer: UserAnswer): string {
  if (answer.type === 'true_false') {
    return answer.value === true ? 'True' : 'False'
  }
  if (answer.type === 'mcq' && question.type === 'question_select' && question.variant === 'mcq') {
    const selected = question.answer.options.filter((o) => answer.selectedIds.includes(o.id))
    return selected.map((o) => o.content.value).join(', ')
  }
  if (answer.type === 'free_response') {
    return answer.value
  }
  if (answer.type === 'blanks') {
    return formatBlanksAnswer(answer)
  }
  if (answer.type === 'table') {
    return Object.entries(answer.cellValues)
      .map(([key, val]) => `[${key}]: ${val}`)
      .join(', ')
  }
  if (answer.type === 'matching') {
    return answer.connections.map((c) => `${c.leftId} → ${c.rightId}`).join(', ')
  }
  if (answer.type === 'equation' && question.type === 'question_equation') {
    return formatEquationAnswer(question, answer)
  }
  if (answer.type === 'algebra' && question.type === 'question_algebra') {
    return formatAlgebraAnswer(question, answer)
  }
  if (answer.type === 'system' && question.type === 'question_equation') {
    return formatSystemAnswer(question, answer)
  }
  if (answer.type === 'points' && isMarkPointsBlock(question)) {
    return formatMarkedPoints(question, answer)
  }
  if (answer.type === 'numberLine' && isNumberLineBlock(question)) {
    return formatNumberLineAnswer(question, answer)
  }
  if (answer.type === 'geometryProof' && isGeometryProof(question)) {
    return geometryProofTutorContext(question, answer)
  }
  return ''
}

/**
 * Main Exercise Renderer Component
 */
const EMPTY_MEDIA_MAP = {} as const

export function ExerciseRenderer({
  groups,
  mode = 'student',
  showCheckAnswer = true,
  className = '',
  mediaMap = EMPTY_MEDIA_MAP,
  exerciseNumber = 1,
  showExerciseNumber = false,
  lessonId = '',
  exerciseId = '',
  onResultsChange,
  hideLatexBlocks = true,
  batchCheckMode = false,
  hideBatchCheckButton = false,
  checkAllTrigger,
  questionCardVariant = 'card',
  showNotebook = false,
  questionLabelsOverride,
  hideHelpSystem = false,
  highlightQuestionLabels = false,
  attachmentAfterPrompt = false,
}: ExerciseRendererProps) {
  const t = useTranslations('courses')
  const locale = useLocale()

  const errorMessages: AnswerErrorMessages = useMemo(
    () => ({
      invalidAnswerType: t('invalidAnswerType'),
      selectTrueFalse: t('selectTrueFalse'),
      noCorrectAnswer: t('noCorrectAnswer'),
      selectAnAnswer: t('selectAnAnswer'),
      enterAnAnswer: t('enterAnAnswer'),
      unknownVariant: t('unknownVariant'),
      validationFailed: t('validationFailed'),
      validationError: t('validationError'),
      connectionError: t('connectionError'),
    }),
    [t],
  )

  // Determine direction based on locale. Section label language follows the
  // locale prefix — Hebrew: א/ב/ג..., English: a/b/c (lowercase).
  const isHebrew = locale?.toLowerCase().startsWith('he') ?? false
  const dir: 'ltr' | 'rtl' = isHebrew ? 'rtl' : 'ltr'

  // Pre-compute one label per question block. Titled sections (`סעיף X`)
  // stamp X on every card (single question → `X`; multiple → `X1`, `X2`);
  // untitled sections keep the per-question running counter across the
  // whole exercise. `questionLabelsOverride` lets callers that render a
  // subset of an exercise's groups (e.g. chat-view section bubbles handing
  // in one group at a time) inject the exercise-wide map so the counter
  // doesn't restart at `א` per bubble and untitled multi-question sections
  // don't collapse to `א1/א2`.
  const questionLabels = useMemo(
    () => questionLabelsOverride ?? computeQuestionLabels(groups, isHebrew),
    [groups, isHebrew, questionLabelsOverride],
  )

  // Track answers and check results for each question block
  const flatBlocks: ContentBlock[] = useMemo(
    () => groups.flatMap((group) => group.blocks),
    [groups],
  )
  const questionBlocks = useMemo(
    () =>
      flatBlocks.filter(
        (block) =>
          block.type === 'question_select' ||
          block.type === 'question_free_response' ||
          block.type === 'question_table' ||
          block.type === 'question_proof' ||
          block.type === 'question_matching' ||
          block.type === 'question_equation' ||
          block.type === 'question_algebra' ||
          isDrawingQuestion(block),
      ) as QuestionBlock[],
    [flatBlocks],
  )

  // Help system state (hint/guiding/solution per question)
  const { helpUsage, activeHelp, handleHintClick, handleGuidingClick, handleSolutionClick } =
    useHelpSystem({
      questionBlocks,
      lessonId,
      exerciseId,
      locale: locale ?? undefined,
      // A geometry proof's steps and the engine's analysis, so a hint fits where the student is.
      describeWork: (questionId) => {
        const question = questionBlocks.find((q) => q.id === questionId)
        if (!question || !isGeometryProof(question)) return undefined
        return geometryProofTutorContext(
          question,
          answers[questionId] ?? getInitialAnswer(question),
        )
      },
    })

  // One independence level per student for dynamic equations and systems, and
  // one for algebra. A debug preview keeps it inside each question instead.
  const hasDynamicEquation = questionBlocks.some(
    (block) =>
      block.type === 'question_equation' && (block.mode === 'dynamic' || block.mode === 'system'),
  )
  const hasAlgebra = questionBlocks.some((block) => block.type === 'question_algebra')
  const equationLevel = useIndependenceLevel('equation', hasDynamicEquation && mode !== 'debug')
  const algebraLevel = useIndependenceLevel('algebra', hasAlgebra && mode !== 'debug')

  // Teacher-dashboard capture. Free-response verdicts are recorded by the
  // validate-answer endpoint (via attemptContext); everything graded here in
  // the browser is reported through recordClientVerdict.
  const attemptContext = useMemo(() => ({ lessonId, exerciseId }), [lessonId, exerciseId])
  const recordClientVerdict = useCallback(
    (question: QuestionBlock, answer: UserAnswer, result: CheckResult) => {
      if (!isClientGradedSubmission(question, answer)) return
      reportQuestionAttempt(attemptContext, question.id, result.isCorrect ? 'correct' : 'wrong')
    },
    [attemptContext],
  )

  // Hydrate the full working-state bundle (answers + outcome visuals + svg)
  // once at mount so a return visit shows typed text, picked options AND the
  // green/red/locked "solved" look. See exerciseStateStorage for schema and
  // legacy fallback. Keyed by exerciseId; cross-view (interactive tab and
  // chat tab share the same cache).
  const hydratedState = useMemo(
    () => (exerciseId ? readExerciseState(exerciseId) : null),
    [exerciseId],
  )

  const [answers, setAnswers] = useState<Record<string, UserAnswer>>(() => {
    const initial: Record<string, UserAnswer> = {}
    questionBlocks.forEach((q) => {
      initial[q.id] = hydratedState?.answers[q.id] ?? getInitialAnswer(q)
    })
    return initial
  })

  const [checkResults, setCheckResults] = useState<Record<string, CheckResult>>(
    () => hydratedState?.checkResults ?? {},
  )
  const [hasChecked, setHasChecked] = useState<Record<string, boolean>>(
    () => hydratedState?.hasChecked ?? {},
  )
  const [isChecking, setIsChecking] = useState<Record<string, boolean>>({})
  const [isBatchChecking, setIsBatchChecking] = useState(false)
  // Pre-seed the "AI explain" guard with the questions that already had a
  // wrong-answer submit saved, so re-mounting doesn't fire the chat trigger
  // again for an incorrect answer the student already got feedback on.
  const chatTriggeredRef = useRef<Set<string>>(
    new Set(
      Object.entries(hydratedState?.checkResults ?? {})
        .filter(([, r]) => !r.isCorrect)
        .map(([id]) => id),
    ),
  )

  // Aggregate correctness tracking
  const totalQuestions = questionBlocks.length
  const correctCount = Object.values(checkResults).filter((r) => r.isCorrect).length
  const allQuestionsCorrect = totalQuestions > 0 && correctCount === totalQuestions
  const allCorrectFiredRef = useRef(false)
  const [showAllCorrectConfetti, setShowAllCorrectConfetti] = useState(false)

  // Report aggregate correctness to parent when check results change
  useEffect(() => {
    if (!onResultsChange) return
    const checkedCount = Object.keys(checkResults).length
    onResultsChange({ totalQuestions, checkedCount, correctCount })
  }, [checkResults, onResultsChange, totalQuestions, correctCount])

  // Fire all-correct celebration once
  useEffect(() => {
    if (allQuestionsCorrect && !allCorrectFiredRef.current) {
      allCorrectFiredRef.current = true
      setShowAllCorrectConfetti(true)
    }
  }, [allQuestionsCorrect])

  // SVG hotspot state (interactive SVGs are separate from QuestionBlock flow).
  // Hydrated from the same bundle so a return visit keeps selected hotspots
  // AND the correct/incorrect border styling.
  const [svgAnswers, setSvgAnswers] = useState<Record<string, UserAnswer>>(
    () => hydratedState?.svgAnswers ?? {},
  )
  const [svgCheckResults, setSvgCheckResults] = useState<Record<string, CheckResult>>(
    () => hydratedState?.svgCheckResults ?? {},
  )

  // Persist the full working-state bundle on every change. Writes happen
  // after render (post-effect) — fine because localStorage is sync and the
  // bundle is small. One effect handles all five state slices so we don't
  // tear the bundle (writing answers at version N but checkResults at N-1
  // during a batch update).
  useEffect(() => {
    if (!exerciseId) return
    writeExerciseState(exerciseId, {
      answers,
      checkResults,
      hasChecked,
      svgAnswers,
      svgCheckResults,
    })
  }, [exerciseId, answers, checkResults, hasChecked, svgAnswers, svgCheckResults])

  const handleSvgHotspotToggle = (blockId: string, hotspotId: string) => {
    setSvgAnswers((prev) => {
      const current = prev[blockId] ?? getInitialSvgAnswer()
      if (current.type !== 'svg') return prev
      const ids = current.selectedHotspotIds.includes(hotspotId)
        ? current.selectedHotspotIds.filter((id) => id !== hotspotId)
        : [...current.selectedHotspotIds, hotspotId]
      return { ...prev, [blockId]: { type: 'svg', selectedHotspotIds: ids } }
    })
  }

  const handleSvgCheck = (blockId: string, block: SvgBlock) => {
    const answer = svgAnswers[blockId] ?? getInitialSvgAnswer()
    if (answer.type !== 'svg') return
    const result = checkSvgAnswer(block, answer.selectedHotspotIds, errorMessages)
    setSvgCheckResults((prev) => ({ ...prev, [blockId]: result }))
  }

  const handleAnswerChange = async (questionId: string, answer: UserAnswer) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }))

    // In batch check mode nothing is graded until the student clicks
    // "Check all" — we just store the answer and let batchCheck handle it.
    if (batchCheckMode) {
      return
    }

    // True/false questions and solved equation / algebra blocks are checked immediately
    const question = questionBlocks.find((q) => q.id === questionId)
    if (question && isAutoGradedAnswer(question, answer)) {
      const result = await checkQuestionAnswer(question, answer, errorMessages, attemptContext)
      recordClientVerdict(question, answer, result)
      setCheckResults((prev) => ({ ...prev, [questionId]: result }))
      setHasChecked((prev) => ({ ...prev, [questionId]: true }))
      if (!result.isCorrect && !chatTriggeredRef.current.has(questionId)) {
        chatTriggeredRef.current.add(questionId)
        window.dispatchEvent(
          new CustomEvent('exercise-incorrect-answer', {
            detail: {
              questionJson: JSON.stringify(question),
              studentAnswer: formatStudentAnswer(question, answer),
            },
          }),
        )
      }
    } else {
      // For other question types, clear the check result (chat trigger stays — one per question)
      setCheckResults((prev) => {
        const next = { ...prev }
        delete next[questionId]
        return next
      })
      setHasChecked((prev) => ({ ...prev, [questionId]: false }))
    }
  }

  /**
   * Run a check against the given answer (already-resolved object, not state).
   * Shared by `handleCheckAnswer` (explicit Check Answer button) and
   * `handleAutoCheckMcq` (button-click auto-check on 2-option MCQs). Sourcing
   * the answer from the parameter — rather than `answers[questionId]` — is
   * important for the auto-check path because React state hasn't flushed yet
   * inside the same click handler that just called `setAnswers`.
   */
  const runCheckWithAnswer = useCallback(
    async (questionId: string, ans: UserAnswer) => {
      const question = questionBlocks.find((q) => q.id === questionId)
      if (!question) return

      setIsChecking((prev) => ({ ...prev, [questionId]: true }))
      try {
        const result = await checkQuestionAnswer(question, ans, errorMessages, attemptContext)
        recordClientVerdict(question, ans, result)
        setCheckResults((prev) => ({ ...prev, [questionId]: result }))
        setHasChecked((prev) => ({ ...prev, [questionId]: true }))
        if (!result.isCorrect && !chatTriggeredRef.current.has(questionId)) {
          chatTriggeredRef.current.add(questionId)
          window.dispatchEvent(
            new CustomEvent('exercise-incorrect-answer', {
              detail: {
                questionJson: JSON.stringify(question),
                studentAnswer: formatStudentAnswer(question, ans),
              },
            }),
          )
        }
      } finally {
        setIsChecking((prev) => ({ ...prev, [questionId]: false }))
      }
    },
    [questionBlocks, errorMessages, attemptContext, recordClientVerdict],
  )

  const handleCheckAnswer = useCallback(
    async (questionId: string) => {
      await runCheckWithAnswer(questionId, answers[questionId])
    },
    [runCheckWithAnswer, answers],
  )

  /**
   * Auto-check path for 2-option single-select MCQ buttons: the click already
   * resolved the new answer, so we update state + run the check against the
   * parameter directly (state has not flushed yet inside this handler).
   */
  const handleAutoCheckMcq = useCallback(
    async (questionId: string, ans: UserAnswer) => {
      setAnswers((prev) => ({ ...prev, [questionId]: ans }))
      await runCheckWithAnswer(questionId, ans)
    },
    [runCheckWithAnswer],
  )

  const handleTableCheckResult = (questionId: string, isCorrect: boolean) => {
    reportQuestionAttempt(attemptContext, questionId, isCorrect ? 'correct' : 'wrong')
    setCheckResults((prev) => ({ ...prev, [questionId]: { isCorrect } }))
    setHasChecked((prev) => ({ ...prev, [questionId]: true }))
    if (!isCorrect && !chatTriggeredRef.current.has(questionId)) {
      chatTriggeredRef.current.add(questionId)
      const question = questionBlocks.find((q) => q.id === questionId)
      window.dispatchEvent(
        new CustomEvent('exercise-incorrect-answer', {
          detail: {
            questionJson: JSON.stringify(question),
            studentAnswer: formatStudentAnswer(question!, answers[questionId]),
          },
        }),
      )
    }
  }

  const handleBatchCheck = async () => {
    if (isBatchChecking) return
    setIsBatchChecking(true)
    try {
      const newResults: Record<string, CheckResult> = {}
      const newHasChecked: Record<string, boolean> = {}
      for (const question of questionBlocks) {
        const answer = answers[question.id] ?? getInitialAnswer(question)
        const result = await checkQuestionAnswer(question, answer, errorMessages, attemptContext)
        recordClientVerdict(question, answer, result)
        newResults[question.id] = result
        newHasChecked[question.id] = true
        if (!result.isCorrect && !chatTriggeredRef.current.has(question.id)) {
          chatTriggeredRef.current.add(question.id)
          window.dispatchEvent(
            new CustomEvent('exercise-incorrect-answer', {
              detail: {
                questionJson: JSON.stringify(question),
                studentAnswer: formatStudentAnswer(question, answer),
              },
            }),
          )
        }
      }
      setCheckResults((prev) => ({ ...prev, ...newResults }))
      setHasChecked((prev) => ({ ...prev, ...newHasChecked }))
    } finally {
      setIsBatchChecking(false)
    }
  }

  // Parent-driven "Check all" — a parent with multiple ExerciseRenderer
  // children can bump `checkAllTrigger` to grade every child from a single
  // button. We intentionally ignore the initial undefined/0 value so mounting
  // doesn't auto-grade.
  const triggerRef = useRef<number | undefined>(checkAllTrigger)
  useEffect(() => {
    if (!batchCheckMode) return
    if (checkAllTrigger === undefined || checkAllTrigger === 0) return
    if (triggerRef.current === checkAllTrigger) return
    triggerRef.current = checkAllTrigger
    handleBatchCheck()
    // handleBatchCheck is stable via closure; we intentionally only depend on
    // the trigger to avoid re-firing on unrelated re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkAllTrigger, batchCheckMode])

  /**
   * Render a single block, returning the node and the next question index
   * after incrementing for question blocks (table/select/free_response/
   * matching). Rich text, latex, html, svg, media, geometry, axis, and
   * multi-axis blocks leave the counter untouched so the letter sequence
   * stays aligned with the spec.
   */
  const renderBlock = (
    block: ContentBlock,
    questionIndex: number,
  ): { node: React.ReactNode; nextIndex: number } => {
    // Geometry/Axis — media-only display blocks (type not in ContentBlock union)
    const b = block as ContentBlock & {
      geometry?: unknown
      axis?: unknown
      layout?: string
      prompt?: unknown
    }
    // With attachmentAfterPrompt (chat view on mobile) a side-by-side sketch is
    // too narrow to read, so stack it below its prompt text instead.
    const graphLayout: 'textAbove' | 'textBelow' | 'textLeft' | 'textRight' = attachmentAfterPrompt
      ? 'textAbove'
      : (b.layout as 'textAbove' | 'textBelow' | 'textLeft' | 'textRight') || 'textRight'
    // Geometry blocks only draw, unless they set goals to prove (a question).
    if (b.type === ('question_geometry' as string) && !isGeometryProof(b)) {
      const geometryBlock = b as ContentBlock & {
        geometry?: GeometrySpecV1
        displaySize?: DisplaySize
      }
      return {
        node: (
          <GraphWithPrompt
            key={b.id}
            blockId={b.id}
            layout={graphLayout}
            prompt={b.prompt as import('@/infra/types/exercise').InlineRichText | undefined}
          >
            <GeometryRenderer
              blockId={b.id}
              spec={geometryBlock.geometry as GeometrySpecV1}
              displaySize={geometryBlock.displaySize}
            />
          </GraphWithPrompt>
        ),
        nextIndex: questionIndex,
      }
    }
    // Axis blocks only draw, unless the student answers on them (a question).
    if (b.type === ('question_axis' as string) && !isAxisQuestion(b)) {
      const axisBlock = b as ContentBlock & {
        axis?: AxisSpecV1 | NumberLineSpecV1
        displaySize?: DisplaySize
      }
      if (axisBlock.axis?.kind === 'numberLine') {
        return {
          node: (
            <GraphWithPrompt
              key={b.id}
              blockId={b.id}
              layout={b.layout === 'textBelow' ? 'textBelow' : 'textAbove'}
              prompt={b.prompt as import('@/infra/types/exercise').InlineRichText | undefined}
            >
              <NumberLineView spec={axisBlock.axis} />
            </GraphWithPrompt>
          ),
          nextIndex: questionIndex,
        }
      }
      return {
        node: (
          <GraphWithPrompt
            key={b.id}
            blockId={b.id}
            layout={graphLayout}
            prompt={b.prompt as import('@/infra/types/exercise').InlineRichText | undefined}
          >
            <AxisRenderer
              blockId={b.id}
              spec={axisBlock.axis as AxisSpecV1}
              displaySize={axisBlock.displaySize}
            />
          </GraphWithPrompt>
        ),
        nextIndex: questionIndex,
      }
    }
    if (b.type === ('question_multi_axis' as string)) {
      const multiAxisBlock = b as unknown as {
        id: string
        graphs: Array<{ id: string; label: string; axis: AxisSpecV1; order: number }>
        prompt?: {
          type: 'rich_text'
          format: 'md-math-v1'
          value: string
          mediaIds?: string[]
        }
        textPosition?: 'above' | 'below'
        columnsPerRow?: 1 | 2 | 4
      }
      return {
        node: (
          <div key={multiAxisBlock.id}>
            <MultiAxisRenderer
              blockId={multiAxisBlock.id}
              graphs={multiAxisBlock.graphs}
              prompt={multiAxisBlock.prompt}
              textPosition={multiAxisBlock.textPosition ?? 'above'}
              columnsPerRow={multiAxisBlock.columnsPerRow}
            />
          </div>
        ),
        nextIndex: questionIndex,
      }
    }

    // Rich text block - just render content
    //
    // These standalone rich_text blocks act as the exercise's "question data"
    // (נתוני השאלה): the preamble that describes the problem before the
    // sub-item questions. Sized at text-body-md / font-medium to match the
    // sub-item prompts (McqQuestion et al.) so the preamble and questions
    // read as one continuous exercise. The prose-p:* variants force the size
    // through Tailwind Typography's per-element rules so paragraphs don't
    // fall back to prose's default `p` sizing.
    if (block.type === 'rich_text') {
      return {
        node: (
          <FadeIn key={block.id}>
            <div className="prose prose-slate dark:prose-invert max-w-none text-foreground text-body-md font-medium prose-p:text-body-md prose-p:font-medium">
              <RichTextRenderer block={block} />
            </div>
          </FadeIn>
        ),
        nextIndex: questionIndex,
      }
    }

    // LaTeX blocks: hidden by default in the viewer. They are kept in
    // exercise content as a source-of-truth reference (the script
    // converter inserts parsed structured blocks alongside them) but
    // students see only the parsed output. Callers that need to show
    // the raw LaTeX (admin previews, etc.) can pass
    // `hideLatexBlocks={false}`.
    if (block.type === 'latex') {
      if (hideLatexBlocks) return { node: null, nextIndex: questionIndex }
      return {
        node: (
          <FadeIn key={block.id}>
            <div className="prose prose-slate dark:prose-invert max-w-none text-foreground leading-relaxed">
              <LatexBlockRenderer block={block} />
            </div>
          </FadeIn>
        ),
        nextIndex: questionIndex,
      }
    }

    // SVG block - static or interactive
    if (block.type === 'svg') {
      const svgBlock = block as SvgBlock
      if (svgBlock.interactive && svgBlock.hotspots?.length) {
        const svgAnswer = svgAnswers[svgBlock.id] ?? getInitialSvgAnswer()
        const svgResult = svgCheckResults[svgBlock.id] || null
        const svgDisabled = svgResult?.isCorrect
        return {
          node: (
            // Intentionally NO `notebookContextTitle` — interactive SVG
            // hotspots have no `hint` / `solution` fields (see
            // `SvgBlock` in `types.ts`), so per boss's spec they're
            // outside the notebook set alongside geometry / axis. Add
            // the prop here later if the block gains hint/solution.
            <QuestionCard
              key={svgBlock.id}
              showCheckButton={showCheckAnswer}
              onCheckAnswer={() => handleSvgCheck(svgBlock.id, svgBlock)}
              disabled={!!svgDisabled}
              loading={false}
              checked={!!svgResult}
              checkResult={svgResult}
              checkAnswerText={t('checkAnswer')}
              correctText={t('correct')}
              incorrectText={t('incorrect')}
              variant={questionCardVariant}
            >
              <SvgRenderer
                block={svgBlock}
                selectedHotspotIds={svgAnswer.type === 'svg' ? svgAnswer.selectedHotspotIds : []}
                onHotspotToggle={(id) => handleSvgHotspotToggle(svgBlock.id, id)}
                disabled={!!svgDisabled}
                checkResult={svgResult}
                correctHotspotIds={svgBlock.correctHotspotIds}
                displaySize={svgBlock.displaySize}
              />
            </QuestionCard>
          ),
          nextIndex: questionIndex,
        }
      }
      return {
        node: (
          <div key={svgBlock.id}>
            <SvgRenderer block={svgBlock} displaySize={svgBlock.displaySize} />
          </div>
        ),
        nextIndex: questionIndex,
      }
    }

    // HTML block - render sanitized HTML
    if (block.type === 'html') {
      return {
        node: (
          <div
            key={block.id}
            className="prose prose-slate dark:prose-invert max-w-none text-foreground leading-relaxed"
          >
            <HtmlBlockRenderer block={block} />
          </div>
        ),
        nextIndex: questionIndex,
      }
    }

    // Media block - render image or video from mediaMap
    if (block.type === 'media') {
      const mediaBlock = block as MediaBlock
      const media = mediaMap[mediaBlock.mediaId]

      if (!media) {
        return {
          node: (
            <div key={mediaBlock.id} className="my-4">
              <p className="text-body-sm text-muted-foreground">{t('videoUnavailable')}</p>
            </div>
          ),
          nextIndex: questionIndex,
        }
      }

      // Check if media is a video (type field or mimeType starts with 'video/')
      const isVideo = media.type === 'video' || media.mimeType?.startsWith('video/')

      if (isVideo) {
        return {
          node: (
            <div key={mediaBlock.id} className="my-4">
              <VideoPlayer src={media.url} mimeType={media.mimeType} />
            </div>
          ),
          nextIndex: questionIndex,
        }
      }

      // Otherwise render as image (using getMediaUrl for proper URL resolution)
      const imageSrc = getMediaUrl(media.url)
      return {
        node: (
          <div
            key={mediaBlock.id}
            className="my-4 rounded-xl overflow-hidden border border-border/60 bg-muted/30"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc}
              alt={media.alt || media.filename || ''}
              className="w-full h-auto max-h-96 object-contain"
            />
          </div>
        ),
        nextIndex: questionIndex,
      }
    }

    // NOTE: We count question_table / question_proof as questions so they get their own section letter.
    // Rich text / latex blocks must NOT increment the counter.
    const nextIndex =
      block.type === 'question_select' ||
      block.type === 'question_free_response' ||
      block.type === 'question_table' ||
      block.type === 'question_proof' ||
      block.type === 'question_matching' ||
      block.type === 'question_equation' ||
      block.type === 'question_algebra' ||
      isDrawingQuestion(block)
        ? questionIndex + 1
        : questionIndex

    // Question blocks - render with answer UI
    const question = block as QuestionBlock

    // Section-aware label from the pre-computed map (`א`, `ד3`, ...).
    // `computeQuestionLabels` only stamps the FIRST question in each
    // section, so multi-question sections show one badge and the rest of
    // the cards flow under it unlabeled — `undefined` tells QuestionCard
    // to skip its badge slot.
    const questionLabel = questionLabels.get(question.id)

    const answer = answers[question.id] ?? getInitialAnswer(question)
    const checkResult = checkResults[question.id] || null
    const checked = hasChecked[question.id] || false
    const disabled = checked && checkResult?.isCorrect

    // True/False, single-select MCQ, Table, Equation, Algebra and geometry proof
    // questions don't use the generic check button — TF + single-select MCQ
    // auto-check on click and a solved equation, algebra block or proof
    // auto-checks on its last step (see
    // handleAnswerChange + handleAutoCheckMcq). In batch check mode the
    // per-question check button is always hidden — grading happens through
    // the single "Check all" button instead.
    const isSingleSelectMcq =
      question.type === 'question_select' &&
      question.variant === 'mcq' &&
      !question.answer.multiSelect
    const showCheckButton =
      showCheckAnswer &&
      !batchCheckMode &&
      !(question.type === 'question_select' && question.variant === 'true_false') &&
      !isSingleSelectMcq &&
      question.type !== 'question_table' &&
      question.type !== 'question_proof' &&
      question.type !== 'question_equation' &&
      question.type !== 'question_algebra' &&
      !isGeometryProof(question)

    // Help system for this question (always shown — AI fallback when no backend content).
    // In batch check mode the help system is hidden: the student should
    // attempt the test without hints/solutions. In chat-view mode the caller
    // (ExerciseSectionBubble) renders its own QuickActionChips outside the
    // renderer, so we hide the inline HelpSystem to avoid duplicate hint UX.
    const helpSystemNode =
      batchCheckMode || hideHelpSystem ? null : (
        <HelpSystem
          question={question}
          helpUsage={
            helpUsage[question.id] ?? {
              hintShown: false,
              hintAiAsked: false,
              guidingUsed: false,
              guidingAiAsked: false,
              solutionUnlocked: false,
              solutionShown: false,
              solutionAiAsked: false,
            }
          }
          activeHelp={activeHelp[question.id] ?? null}
          onHintClick={() => handleHintClick(question.id)}
          onGuidingClick={() => handleGuidingClick(question.id)}
          onSolutionClick={() => handleSolutionClick(question.id)}
          hintLabel={t('helpHint')}
          guidingLabel={t('helpGuidingQuestion')}
          solutionLabel={t('helpSolution')}
        />
      )

    const attachment = (question as QuestionBlock & { attachment?: QuestionAttachment }).attachment
    // Proofs place their diagram beside the table themselves (see ProofQuestion),
    // so they skip both the after-prompt slot and the card-level wrapper.
    const ownsAttachmentLayout = question.type === 'question_proof'
    const afterPrompt =
      attachment && attachmentAfterPrompt && !ownsAttachmentLayout
        ? renderQuestionAttachment(question.id, attachment)
        : undefined

    const cardNode = (
      <QuestionCard
        key={question.id}
        showCheckButton={showCheckButton}
        onCheckAnswer={() => handleCheckAnswer(question.id)}
        disabled={!!disabled}
        loading={!!isChecking[question.id]}
        checked={checked}
        checkResult={checkResult}
        checkAnswerText={t('checkAnswer')}
        correctText={t('correct')}
        incorrectText={t('incorrect')}
        questionLabel={questionLabel}
        questionLabelHighlighted={highlightQuestionLabels}
        dir={dir}
        helpSystem={helpSystemNode}
        // Per-block notebook requires two opt-ins:
        //   1. Caller-level `showNotebook` — the workspace has a chat
        //      surface (ChatInterface / ChatLessonRunnerView) to hear
        //      the ask-action dispatch.
        //   2. Block-level `question.showNotebook === true` — the
        //      admin toggled it on for this specific block (Admin
        //      repo PR #409).
        // Geometry / axis / multi-axis never wrap in QuestionCard so
        // they can't opt in even if the field is set; an axis the student
        // answers on (points, a number line) does, but has no such field. Interactive-SVG
        // hotspots use the earlier QuestionCard branch and don't
        // read the field either.
        notebookContextTitle={
          showNotebook && (question as { showNotebook?: boolean }).showNotebook === true
            ? questionLabel
            : undefined
        }
        animationDelay={nextIndex * 0.08}
        variant={questionCardVariant}
      >
        {/* Render appropriate question component based on type */}
        {question.type === 'question_select' && question.variant === 'true_false' && (
          <TrueFalseQuestion
            afterPrompt={afterPrompt}
            question={question as QuestionSelectTrueFalseBlock}
            answer={answer}
            onChange={(ans) => handleAnswerChange(question.id, ans)}
            disabled={!!disabled}
            checkResult={checkResult}
          />
        )}
        {question.type === 'question_select' && question.variant === 'mcq' && (
          <McqQuestion
            afterPrompt={afterPrompt}
            question={question as QuestionSelectMcqBlock}
            answer={answer}
            onChange={(ans) => handleAnswerChange(question.id, ans)}
            disabled={!!disabled}
            checkResult={checkResult}
            t={t}
            onAutoSubmit={
              batchCheckMode ? undefined : (ans) => handleAutoCheckMcq(question.id, ans)
            }
          />
        )}
        {question.type === 'question_free_response' && question.answer.blanks && (
          <FillBlanksQuestion
            afterPrompt={afterPrompt}
            question={question as QuestionFreeResponseBlock}
            answer={answer}
            onChange={(ans) => handleAnswerChange(question.id, ans)}
            disabled={!!disabled}
            checkResult={checkResult}
            t={t}
          />
        )}
        {question.type === 'question_free_response' && !question.answer.blanks && (
          <FreeResponseQuestion
            afterPrompt={afterPrompt}
            question={question as QuestionFreeResponseBlock}
            answer={answer}
            onChange={(ans) => handleAnswerChange(question.id, ans)}
            disabled={!!disabled}
            checkResult={checkResult}
            t={t}
          />
        )}
        {question.type === 'question_table' && (
          <TableQuestion
            afterPrompt={afterPrompt}
            question={question as QuestionTableBlock}
            answer={answer}
            onChange={(ans) => handleAnswerChange(question.id, ans)}
            disabled={!!disabled}
            checked={checked}
            allCorrect={!!disabled}
            onCheckResult={(correct) => handleTableCheckResult(question.id, correct)}
            t={t}
          />
        )}
        {question.type === 'question_proof' && (
          <ProofQuestion
            question={question as QuestionProofBlock}
            attachment={attachment}
            answer={answer}
            onChange={(ans) => handleAnswerChange(question.id, ans)}
            checked={checked}
            allCorrect={!!disabled}
            onCheckResult={(correct) => handleTableCheckResult(question.id, correct)}
            t={t}
          />
        )}
        {question.type === 'question_matching' && (
          <MatchingQuestion
            afterPrompt={afterPrompt}
            question={question as QuestionMatchingBlock}
            answer={answer}
            onChange={(ans) => handleAnswerChange(question.id, ans)}
            disabled={!!disabled}
            checkResult={checkResult}
            t={t}
          />
        )}
        {question.type === 'question_equation' && (
          <EquationQuestion
            question={question as QuestionEquationBlock}
            answer={answer}
            onChange={(ans) => handleAnswerChange(question.id, ans)}
            onWrongChoice={
              batchCheckMode
                ? undefined
                : () => reportQuestionAttempt(attemptContext, question.id, 'wrong')
            }
            // Outside batch mode "start over" clears the verdict, so it stays available.
            disabled={batchCheckMode && !!disabled}
            t={t}
            independenceLevel={equationLevel.level}
            onIndependenceLevelChange={equationLevel.setLevel}
          />
        )}
        {question.type === 'question_algebra' && (
          <AlgebraQuestion
            question={question as QuestionAlgebraBlock}
            answer={answer}
            onChange={(ans) => handleAnswerChange(question.id, ans)}
            onWrongChoice={
              batchCheckMode
                ? undefined
                : () => reportQuestionAttempt(attemptContext, question.id, 'wrong')
            }
            disabled={batchCheckMode && !!disabled}
            t={t}
            independenceLevel={algebraLevel.level}
            onIndependenceLevelChange={algebraLevel.setLevel}
          />
        )}
        {isNumberLineBlock(question) && (
          <NumberLineQuestion
            question={question}
            answer={answer}
            onChange={(ans) => handleAnswerChange(question.id, ans)}
            disabled={!!disabled}
            checkResult={checkResult}
            t={t}
          />
        )}
        {isGeometryProof(question) && (
          <GeometryProofQuestion
            question={question}
            answer={answer}
            onChange={(ans) => handleAnswerChange(question.id, ans)}
            onWrongStep={
              batchCheckMode
                ? undefined
                : () => reportQuestionAttempt(attemptContext, question.id, 'wrong')
            }
            disabled={batchCheckMode && !!disabled}
            t={t}
          />
        )}
        {isMarkPointsBlock(question) && (
          <AxisPointsQuestion
            question={question}
            answer={answer}
            onChange={(ans) => handleAnswerChange(question.id, ans)}
            disabled={!!disabled}
            checkResult={checkResult}
            t={t}
          />
        )}
      </QuestionCard>
    )

    const node =
      attachment && !attachmentAfterPrompt && !ownsAttachmentLayout ? (
        <QuestionWithAttachment
          key={question.id}
          layout={attachment.layout}
          question={cardNode}
          attachment={renderQuestionAttachment(question.id, attachment)}
        />
      ) : (
        cardNode
      )

    return { node, nextIndex }
  }

  // Validate content structure
  if (!Array.isArray(groups)) {
    return (
      <div className={cn('w-full max-w-3xl mx-auto', className)}>
        <Card className="p-card-padding border-destructive bg-destructive/5">
          <div className="flex items-start gap-3">
            <XCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-body-lg font-semibold text-destructive mb-1">
                Invalid Content Format
              </h3>
              <p className="text-body-sm text-muted-foreground">
                Expected: ExerciseBlockGroup[] from getExerciseBlockGroups()
              </p>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <MediaMapProvider value={mediaMap}>
      <div className={cn('w-full max-w-3xl mx-auto', className)}>
        {/* Exercise Number Bubble - only shown when explicitly enabled (e.g. multiple exercises on one page) */}
        {/* NOTE: We intentionally avoid flex-row-reverse here because it inverts the bubble
             position depending on DOM order. Instead we pin the bubble via auto margins. */}
        {showExerciseNumber && (
          <div className="w-full flex items-center justify-between mb-6">
            <div
              className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center bg-muted border border-border shadow-elevation-1',
                isHebrew ? 'ml-auto' : 'mr-auto',
              )}
            >
              <span className="font-bold text-body-sm">{String(exerciseNumber)}</span>
            </div>
          </div>
        )}

        {/* Progress Bar — only when 2+ questions */}
        {totalQuestions >= 2 && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-body-xs text-muted-foreground">
                {correctCount} / {totalQuestions} נכון
              </p>
              {/* Dot indicators — one per question. Uses a running 1..N
                  index (not the section letter) so multi-question sections
                  don't collapse to identical dots — the section letter is
                  a section-scoped anchor, whereas dots are a per-question
                  progress readout. */}
              <div className="flex items-center gap-1.5">
                {questionBlocks.map((q, i) => {
                  const result = checkResults[q.id]
                  const isCorrect = result?.isCorrect
                  const isChecked = !!result
                  const qLabel = String(i + 1)
                  return (
                    <div
                      key={q.id}
                      title={`שאלה ${qLabel}`}
                      className={cn(
                        'w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-slow',
                        !isChecked && 'bg-muted border border-border/40 text-muted-foreground',
                        isChecked &&
                          !isCorrect &&
                          'bg-destructive/15 border border-destructive/30 text-destructive',
                        isCorrect && 'bg-success/15 border border-success/30 text-success',
                      )}
                    >
                      {qLabel}
                    </div>
                  )
                })}
              </div>
            </div>
            <Progress
              value={totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0}
              className="h-1.5 rounded-full"
            />
          </div>
        )}

        {/* All-correct celebration */}
        <Confetti active={showAllCorrectConfetti} duration={3000} />
        {allQuestionsCorrect && (
          <FadeIn>
            <div className="rounded-2xl bg-gradient-to-r from-success/15 via-success/10 to-success/15 border-2 border-success/30 p-5 text-center flex flex-col items-center gap-content-gap-xs shadow-card">
              <div className="flex items-center gap-content-gap-xs">
                <Sparkles className="w-6 h-6 text-success" />
                <span className="text-heading-lg font-black text-success">{t('correct')}</span>
                <Sparkles className="w-6 h-6 text-success" />
              </div>
              <p className="text-body-sm text-success/70">כל התשובות נכונות</p>
            </div>
          </FadeIn>
        )}

        <div className="flex flex-col gap-content-gap-lg">
          {(() => {
            let questionIndex = 0
            const groupNodes: React.ReactNode[] = []
            groups.forEach((group, groupIdx) => {
              const blockNodes = group.blocks.map((block) => {
                const { node, nextIndex } = renderBlock(block, questionIndex)
                questionIndex = nextIndex
                return node
              })
              groupNodes.push(
                <React.Fragment key={`group-${groupIdx}`}>{blockNodes}</React.Fragment>,
              )
            })
            return groupNodes
          })()}

          {batchCheckMode && !hideBatchCheckButton && totalQuestions > 0 && (
            <div className="flex justify-center pt-2">
              <Button
                onClick={handleBatchCheck}
                disabled={isBatchChecking}
                size="lg"
                className="rounded-xl font-bold text-body-md text-white"
              >
                {isBatchChecking ? (
                  <>
                    <Loader2 className="w-5 h-5 me-2 animate-spin" />
                    {t('checkAnswer')}
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 me-2" />
                    {t('checkAllAnswers')}
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>
    </MediaMapProvider>
  )
}
