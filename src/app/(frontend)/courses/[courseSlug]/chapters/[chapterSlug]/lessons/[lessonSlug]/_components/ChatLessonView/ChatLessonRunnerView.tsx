'use client'

import { useCurrentUser } from '@/client/hooks/useCurrentUser'
import { useMediaQuery } from '@/client/hooks/useMediaQuery'
import { useRouterWithLoading } from '@/infra/loading/hooks/useRouterWithLoading'
import { useParams } from 'next/navigation'
import { GUEST_VIEWER, clampToLearningExerciseGate, getUserTierSlug } from '@/lib/tiers'
import type { Exercise, Media } from '@/infra/types/content'
import { isDrawingQuestion, type ContentBlock } from '@/infra/types/exercise'
import { getExerciseBlockGroups } from '@/lib/exercises/getExerciseBlocks'
import { formatExerciseContextMessage } from '@/infra/llm/exercise-context'
import { formatAuthoredChatContent } from '@/infra/utils/formatAuthoredChatContent'
import { uploadDataUrlAsMedia } from '@/infra/media/uploadDataUrl'
import { ExerciseRenderer } from '@/ui/web/exerciserenderer'
import {
  clearExerciseState,
  patchExerciseStateBlockMeta,
} from '@/ui/web/exerciserenderer/utils/exerciseStateStorage'
import { reportQuestionAttempt } from '@/ui/web/exerciserenderer/utils/questionAttemptReporter'
import { geometryProofWorkContext } from '@/ui/web/exerciserenderer/utils/geometryProofAnswer'
import { logger } from '@/infra/utils/logger'
import { useGuestTrial } from '@/ui/web/guest-trial/GuestTrialContext'
import { GuestTrialLockCard } from '@/ui/web/guest-trial/GuestTrialLockCard'
import { useLocale, useTranslations } from '@/ui/web/providers/I18n'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChatInputDock } from './ChatInputPanel'
import { ChatLessonProgress } from './ChatLessonProgress'
import { GivenDataFloating } from './GivenDataFloating'
import { ContinueButton } from './bubbles/ContinueButton'
import { ExerciseSectionBubble, MOBILE_QUERY } from './bubbles/ExerciseSectionBubble'
import { QuestionHeaderBadges } from './bubbles/QuestionHeaderBadges'
import type { ValidationErrorMessages } from './bubbles/ChatFreeResponseBubble'
import { PendingBubble } from './bubbles/PendingBubble'
import { StudentBubble } from './bubbles/StudentBubble'
import { TeacherBubble } from './bubbles/TeacherBubble'
import { TierLockBubble } from './bubbles/TierLockBubble'
import { SkippedMarker } from './bubbles/SkippedMarker'
import { QuotaExhaustedCard } from './bubbles/QuotaExhaustedCard'
import { ReviewOfferCard } from './bubbles/ReviewOfferCard'
import { LessonSummaryCard, type LessonSummaryCopy } from './bubbles/LessonSummaryCard'
import { LessonContentBubble, lessonContentStorageId } from './bubbles/LessonContentBubble'
import {
  classifyLessonOutcome,
  computeLessonStats,
  computeMoneySaved,
  type LessonOutcome,
  type LessonStats,
} from './lessonSummary'
import { pinScrollAnchor } from './pinScrollAnchor'
import { isSectionEligibleForReview } from './reviewEligibility'
import { TIER_PRICE_ILS, type TierSlug } from '@/lib/tiers'
import type { SectionOutcome, StreamEntry } from './types'
import { useBrowserTTS } from './useBrowserTTS'
import { useChatChannel } from './useChatChannel'
import { isAnswerRequired, useExerciseWalker } from './useExerciseWalker'
import { useLessonChatProgress } from './useLessonChatProgress'
import { pickCorrectReaction } from './correctResponses'

const CELEBRATION_ADVANCE_MS = 1500

/**
 * Window event name used by ChatLessonView's menu-dropdown "restart"
 * action to trigger ActiveChat's reset handler. The reset logic has to
 * stay inside ActiveChat (where `clearProgress`, walker state, and the
 * remount key all live), so the menu-side publisher just fires this
 * event instead of threading a callback through multiple layers.
 */
export const CHAT_LESSON_RESET_EVENT = 'chat-lesson-reset' as const

/** Stable empty map — avoids feeding a fresh `{}` into MediaMapProvider on
 *  every render, which would re-fire every `useMediaMap` descendant. */
const EMPTY_MEDIA_MAP: Record<string, Media> = {}

/**
 * Section stream keys are built as `sec-${exercise.id}-${groupIndex}`.
 * Split on the LAST dash so an id that ever acquires dashes still parses
 * cleanly; today Mongo ObjectIds are pure hex, but the walker key format
 * is the public contract between the walker + the outcome handler.
 */
/**
 * Per-section help stage tracked by `handleQuickAction`.
 *
 *   idle         → chip has never been tapped for this section.
 *   field-shown  → tap #1 posted the authored hint/fullSolution field as an
 *                  assistant bubble. Tap #2 will ask Gemini with that content
 *                  passed as `previousContent` so it doesn't repeat it.
 *   ai-asked     → the Gemini follow-up (or the straight-to-AI fallback when
 *                  no authored content exists) has fired. Chip is disabled.
 */
type HelpStage = 'idle' | 'field-shown' | 'ai-asked'

/**
 * Pull the authored hint or fullSolution out of every question block in a
 * section and join them with blank lines. We join rather than pick-first
 * because sections can carry multiple questions and the authored field for
 * each is attached to its own block — concatenating keeps every piece of
 * authored help visible on the first tap.
 *
 * Returns an empty string when nothing is authored, which the caller treats
 * as "go straight to Gemini on the first tap and lock the chip."
 */
export function isHelpQuestionBlock(block: { type: string }): boolean {
  return (
    block.type === 'question_select' ||
    block.type === 'question_free_response' ||
    block.type === 'question_table' ||
    block.type === 'question_proof' ||
    block.type === 'question_matching' ||
    block.type === 'question_equation' ||
    block.type === 'question_algebra' ||
    isDrawingQuestion(block)
  )
}

function collectSectionHelpContent(
  blocks: Array<{ type: string; hint?: { value?: string }; fullSolution?: { value?: string } }>,
  action: 'hint' | 'explain',
): string {
  const field = action === 'hint' ? 'hint' : 'fullSolution'
  const parts: string[] = []
  for (const block of blocks) {
    if (!isHelpQuestionBlock(block)) continue
    const raw = block[field]?.value?.trim()
    if (raw) parts.push(raw)
  }
  return parts.join('\n\n')
}

function parseSectionKey(key: string): { exerciseId: string; groupIndex: number } | null {
  if (!key.startsWith('sec-')) return null
  const rest = key.slice(4)
  const lastDash = rest.lastIndexOf('-')
  if (lastDash === -1) return null
  const exerciseId = rest.slice(0, lastDash)
  const groupIndex = Number(rest.slice(lastDash + 1))
  if (!Number.isFinite(groupIndex)) return null
  return { exerciseId, groupIndex }
}

interface ChatLessonRunnerViewProps {
  lessonId: string
  lessonTitle: string
  exercises: Exercise[]
  mediaMap?: Record<string, Media>
  /** TTS instance hoisted from the parent (ChatLessonView) so its mute
   *  state can also drive the LessonMenu's mute item. */
  tts: ReturnType<typeof useBrowserTTS>
  /**
   * 1-based position of this lesson in the order the user first opened
   * learning lessons (not course order). Drives the free-tier exercise clamp —
   * `canAccessLearningExercise` unlocks the first 3 exercises in lessons
   * outside the user's first 3 opened, and the walker emits a `tier-lock`
   * terminator at that cutoff. `null` disables the cap.
   */
  lessonLearningIndex?: number | null
  /**
   * Next lesson of the same type (learning / practice / exam) in the
   * course. Drives the summary card's "next lesson" CTA. Null when this
   * is the last lesson of its type — the finish button then falls back
   * to routing to the course index.
   */
  nextSameTypeLesson?: {
    slug: string | null
    title: string | null
    chapterSlug: string | null
  } | null
  /** The lesson's own content blocks (`lesson.content`), rendered above the welcome bubble. */
  lessonContentBlocks?: ContentBlock[]
  /**
   * Exercise index from the page's `?block=N` link (e.g. back from sign-in
   * after a guest trial). The chat opens straight on that exercise, past the
   * welcome. Null opens as usual.
   */
  linkedExerciseIndex?: number | null
}

export function ChatLessonRunnerView(props: ChatLessonRunnerViewProps) {
  // Reset action (now in the LessonMenu dropdown) remounts ActiveChat so
  // all internal state (entries, walker, chat channel) starts fresh —
  // the same guarantee the previous hasStarted-toggling flow gave us,
  // minus the extra start card. A reset also drops the `?block=` link, so
  // starting over really starts at the welcome.
  const [resetKey, setResetKey] = useState(0)
  return (
    <ActiveChat
      key={resetKey}
      {...props}
      linkedExerciseIndex={resetKey === 0 ? props.linkedExerciseIndex : null}
      onExit={() => setResetKey((k) => k + 1)}
    />
  )
}

interface ActiveChatProps extends ChatLessonRunnerViewProps {
  onExit: () => void
}

function ActiveChat({
  lessonId,
  lessonTitle,
  exercises,
  mediaMap,
  tts,
  onExit,
  lessonLearningIndex = null,
  nextSameTypeLesson = null,
  lessonContentBlocks = [],
  linkedExerciseIndex = null,
}: ActiveChatProps) {
  const t = useTranslations('courses')
  const locale = useLocale()
  const isHebrew = locale?.toLowerCase().startsWith('he') ?? false
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const scrollerRef = useRef<HTMLElement | null>(null)
  const streamRef = useRef<HTMLDivElement | null>(null)

  // Clamp the walker's exercise list to the student's tier gate (longest
  // prefix passing `canAccessLearningExercise`). When the clamp cuts something
  // off the walker's terminator becomes a `tier-lock` entry (see useExerciseWalker).
  // A guest trial clamps to exercise 1 and ends on a sign-in card; it also
  // gets no AI tutor (corrections, AI hints, notebook checks, typed questions),
  // which needs an account.
  const { user } = useCurrentUser()
  const guestTrial = useGuestTrial()
  const gateUser = useMemo(
    () =>
      guestTrial
        ? GUEST_VIEWER
        : { currentTier: getUserTierSlug(user as { currentTier?: string | null } | null) },
    [guestTrial, user],
  )
  const cappedExercises = useMemo(
    () => clampToLearningExerciseGate(gateUser, lessonLearningIndex, exercises),
    [exercises, lessonLearningIndex, gateUser],
  )

  const [entries, setEntries] = useState<StreamEntry[]>([])
  // Separate tick for "stream grew at the end" — the scroll-to-bottom effect
  // keys on this instead of entries.length so that answering a past section
  // (which inserts feedback mid-stream) doesn't yank the viewport away from
  // where the student is reading.
  const [appendTick, setAppendTick] = useState(0)
  // First block of the newest walker step appended since the last scroll
  // pass: its intro when the step opens a new exercise (intro + section land
  // in one batch), otherwise the section itself. The resume seed replays many
  // steps in one batch, so "newest step" keeps it landing on the current one.
  // `awaitingSection` marks an intro whose own first section hasn't arrived.
  const scrollAnchorRef = useRef<{ key: string; awaitingSection: boolean } | null>(null)
  const append = useCallback((entry: StreamEntry) => {
    if (entry.kind === 'exercise-intro') {
      scrollAnchorRef.current = { key: entry.key, awaitingSection: true }
    } else if (entry.kind === 'exercise-section') {
      const anchor = scrollAnchorRef.current
      scrollAnchorRef.current = anchor?.awaitingSection
        ? { key: anchor.key, awaitingSection: false }
        : { key: entry.key, awaitingSection: false }
    }
    setEntries((prev) => [...prev, entry])
    setAppendTick((t) => t + 1)
  }, [])
  const insertAfter = useCallback((targetKey: string, entry: StreamEntry) => {
    setEntries((prev) => {
      const idx = prev.findIndex((e) => e.key === targetKey)
      if (idx === -1) return [...prev, entry]
      return [...prev.slice(0, idx + 1), entry, ...prev.slice(idx + 1)]
    })
  }, [])
  const replace = useCallback((key: string, entry: StreamEntry) => {
    setEntries((prev) => prev.map((e) => (e.key === key ? entry : e)))
  }, [])

  // Persist walker position across visits so re-entering the lesson resumes
  // on the student's current section instead of restarting from exercise 1.
  // Chat Q&A is NOT restored here — only walker progress — see
  // useLessonChatProgress for the rationale. The same hook also tracks the
  // canned-reaction state (per-exercise "long shown" + lesson-wide last pair)
  // so refreshing mid-lesson doesn't reset the long/short selection rules.
  const {
    initialStepCursor,
    saveStepCursor,
    saveLessonPercent,
    getCorrectResponseState,
    recordCorrectReaction,
    getLessonStartedAt,
    clearProgress,
  } = useLessonChatProgress(lessonId)

  const walker = useExerciseWalker({
    exercises: cappedExercises,
    append,
    isHebrew,
    initialStepCursor,
    linkedExerciseIndex,
    totalExercisesBeforeTierCap: exercises.length,
    offerReview: !guestTrial,
  })
  const currentStep = walker.currentStep
  const currentExercise = currentStep?.exercise ?? null

  // Mirror every walker advance into storage. Fires on seed too (cursor is
  // whatever we resumed to), which is harmless — same value in, same value out.
  // Also persist a lesson-level percentage keyed by lesson id so the course
  // page's roadmap ring can read it (the chat view has no server-side
  // progress writes — see useChatProgressMap).
  useEffect(() => {
    saveStepCursor(walker.stepCursor)
    if (walker.totalSteps > 0) {
      const percent = walker.isComplete
        ? 100
        : Math.round((walker.stepCursor / walker.totalSteps) * 100)
      saveLessonPercent(percent, walker.isComplete)
    }
  }, [walker.stepCursor, walker.totalSteps, walker.isComplete, saveStepCursor, saveLessonPercent])

  // Scope the AI's attention to the current section (not the whole exercise
  // or, worse, whatever exercise the shared lesson-conversation was last
  // talking about). Passing just the current group's blocks + a section-
  // annotated title keeps every chat request grounded in the section the
  // student is actually on.
  const currentExerciseContext = useMemo(() => {
    if (!currentStep) return null
    const { exercise, group, sectionLabel } = currentStep
    const baseTitle = exercise.title?.trim() ?? ''
    const title = sectionLabel ? `${baseTitle} — סעיף ${sectionLabel}`.trim() : baseTitle
    // Cast: our lesson-fetched Media has `filename: string | null | undefined`
    // where the formatter's MediaItem expects `string | undefined`. The
    // formatter only ever falsy-checks filename, so a runtime null is fine.
    return formatExerciseContextMessage(
      title,
      group.blocks as Array<{ id: string; type: string; [key: string]: unknown }>,
      mediaMap as unknown as Parameters<typeof formatExerciseContextMessage>[2],
    )
  }, [currentStep, mediaMap])

  // The student's work in the section (a geometry proof's steps), read when a message is sent.
  const liveExerciseContext = useCallback(
    () =>
      currentStep
        ? geometryProofWorkContext(currentStep.exercise.id, currentStep.group.blocks)
        : null,
    [currentStep],
  )

  const chat = useChatChannel({
    lessonId,
    currentExerciseId: currentExercise?.id ?? null,
    currentExerciseContext,
    liveExerciseContext,
    append,
    replace,
    acknowledgment: t('chatViewAcknowledgment'),
    errorMessage: t('chatViewChatError'),
    authRequiredMessage: t('chatViewAuthRequired'),
    quotaExceededMessage: t('chatViewQuotaExceeded'),
  })

  // Cancel any pending auto-advance timer whenever the student navigates or
  // resets — otherwise a leftover timer would fire after unmount.
  const pendingAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const cancelPendingAdvance = useCallback(() => {
    if (pendingAdvanceRef.current !== null) {
      clearTimeout(pendingAdvanceRef.current)
      pendingAdvanceRef.current = null
    }
  }, [])
  useEffect(() => () => cancelPendingAdvance(), [cancelPendingAdvance])

  const advanceNow = useCallback(() => {
    cancelPendingAdvance()
    walker.advance()
  }, [cancelPendingAdvance, walker])

  // Key of the current walker step. Declared here (above the outcome +
  // submit handlers) so those callbacks can tell whether a reported event
  // came from the ACTIVE section (append feedback at the end + advance the
  // walker) or a PAST one (insert feedback right under that section's
  // bubble, leave the walker where it is).
  // Key of the currently-active bubble. The walker now owns the naming
  // (normal `sec-…` or Task-5 `review-sec-…`) so the runner just reads it;
  // this keeps the scroll-back lock + outcome routing correct in both modes.
  const activeStepKey = walker.currentStepKey

  const correctionPrompt = t('chatViewCorrectionPrompt')
  const totalCappedExercises = cappedExercises.length
  const handleOutcome = useCallback(
    (sectionKey: string, outcome: SectionOutcome) => {
      const isCurrent = sectionKey === activeStepKey
      if (outcome.kind === 'correct') {
        // The section key is `sec-${exercise.id}-${groupIndex}`. Exercise IDs
        // are Mongo ObjectIds (hex, no dashes); the last `-` splits the group
        // index safely regardless of future id format changes.
        const parsed = parseSectionKey(sectionKey)
        const state = getCorrectResponseState()
        // First correct section WITHIN THIS EXERCISE → long variant.
        // Subsequent correct sections in the same exercise → short.
        const wantLong = parsed ? !state.longShownByExerciseId[parsed.exerciseId] : true
        const { text: baseText, pairKey } = pickCorrectReaction({
          wantLong,
          lastPairKey: state.lastPairKey,
        })

        // Transition suffix only fires for the ACTIVE step on the last section
        // of its exercise — a past-section correction shouldn't claim we're
        // moving forward when the walker is already on a later step.
        let text = baseText
        if (isCurrent && walker.currentStep) {
          const step = walker.currentStep
          const isLastSection = step.groupIndex === step.groupsInExercise - 1
          if (isLastSection) {
            const isLastExercise = step.exerciseIndex === totalCappedExercises - 1
            text = isLastExercise
              ? `${baseText} סיימנו את השיעור.`
              : `${baseText} נעבור לתרגיל ${step.ordinal + 1}.`
          }
        }

        if (parsed) recordCorrectReaction(parsed.exerciseId, pairKey)

        const celebrateEntry: StreamEntry = {
          key: `celebrate-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          kind: 'chat-assistant',
          text,
        }
        if (isCurrent) {
          append(celebrateEntry)
          cancelPendingAdvance()
          pendingAdvanceRef.current = setTimeout(() => {
            pendingAdvanceRef.current = null
            walker.advance()
          }, CELEBRATION_ADVANCE_MS)
        } else {
          // Past section finished correctly on scroll-back — route the
          // reaction under THAT section and leave the walker on
          // the current step.
          insertAfter(sectionKey, celebrateEntry)
        }
      } else {
        // Task 2: no inline "correct answer: X" reveal bubble. The question
        // card already marks the chosen option as wrong, and leaving the
        // correct answer unspoken keeps Task 3's 3-option retry flow viable
        // on the same pipeline (revealing it before a retry would spoil the
        // second attempt). The AI correction below still carries both texts
        // so the teacher can reference them.
        //
        // The AI correction request pulls context from the walker's CURRENT
        // step; firing it for a past section would mis-attribute the
        // explanation. Only kick off the AI explain pass for the active
        // section.
        if (isCurrent && !guestTrial) {
          // The i18n provider does literal key lookup only — placeholder
          // substitution is done at the call site with `.replace()`, same
          // pattern as `couponApplied` elsewhere in the app. Fall back to
          // the generic correction prompt when either text is missing
          // (aggregate path, matching questions, etc.).
          const prompt =
            outcome.studentAnswerText && outcome.correctAnswerText
              ? t('chatViewCorrectionPromptWithChoice')
                  .replace('{choice}', outcome.studentAnswerText)
                  .replace('{correct}', outcome.correctAnswerText)
              : correctionPrompt
          chat.requestCorrection(prompt)
        }
      }
    },
    [
      activeStepKey,
      append,
      cancelPendingAdvance,
      chat,
      correctionPrompt,
      getCorrectResponseState,
      guestTrial,
      insertAfter,
      recordCorrectReaction,
      t,
      totalCappedExercises,
      walker,
    ],
  )

  // Right-side student bubbles are suppressed entirely for chat-native
  // question picks — the question card already marks the chosen option as
  // correct (green ✓) or wrong, so an echo bubble is pure duplication. The
  // spec is explicit on both sides:
  //   Task 1 — "no student bubble that duplicates the answer" (correct)
  //   Task 2 — "mark the wrong choice, without a bubble duplicating it"
  // The answer, result, and prior assistance are still saved — the
  // ExerciseRenderer writes them into the shared answer bundle, and the
  // outcome callback carries whatever the AI correction prompt needs.
  // The `onQuestionSubmit` plumbing on ExerciseSectionBubble stays optional
  // so a future task can re-attach a per-question hook without rewiring
  // every call site.

  // Quick-action chip dispatcher. Hint + explain walk a two-click flow:
  //
  //   1. First tap, authored field present → post the field content as an
  //      assistant bubble (no AI call). Stage flips to `field-shown`.
  //   2. First tap, authored field empty → go straight to Gemini with the
  //      generic prompt. Stage flips to `ai-asked` and the chip disables.
  //   3. Second tap, after a field-shown → fire Gemini with a follow-up
  //      prompt that quotes the authored content, so Gemini knows what the
  //      student already saw and must say something different. Stage flips
  //      to `ai-asked` and the chip disables.
  //
  // Skip just advances the walker without any chat roundtrip; skipExercise
  // jumps the walker past every remaining section of the current exercise.
  const hintPrompt = t('chatViewChipHintPrompt')
  const explainPrompt = t('chatViewChipExplainPrompt')
  const hintFollowUpTemplate = t('chatViewChipHintFollowUpPrompt')
  const explainFollowUpTemplate = t('chatViewChipExplainFollowUpPrompt')

  const [sectionHelp, setSectionHelp] = useState<
    Record<string, { hintStage: HelpStage; explainStage: HelpStage }>
  >({})

  const handleQuickAction = useCallback(
    (action: 'hint' | 'explain' | 'skip' | 'skipExercise') => {
      if (action === 'skip') {
        advanceNow()
        return
      }
      if (action === 'skipExercise') {
        cancelPendingAdvance()
        walker.advanceToNextExercise()
        return
      }

      const stepKey = walker.currentStepKey
      const step = walker.currentStep
      if (!stepKey || !step) {
        if (!guestTrial) chat.requestCorrection(action === 'hint' ? hintPrompt : explainPrompt)
        return
      }

      const current = sectionHelp[stepKey] ?? { hintStage: 'idle', explainStage: 'idle' }
      const stage = action === 'hint' ? current.hintStage : current.explainStage
      if (stage === 'ai-asked') return // chip already locked

      // Teacher dashboard: chips act on the whole section, so attribute the
      // press to its first question (sections are almost always single-question).
      const sectionQuestion = step.group.blocks.find(isHelpQuestionBlock)
      if (sectionQuestion?.id) {
        reportQuestionAttempt(
          { lessonId, exerciseId: step.exercise.id },
          sectionQuestion.id,
          action === 'hint' ? 'hint' : 'explanation',
        )
        // Lesson summary counts an explanation as help.
        if (action === 'explain') {
          patchExerciseStateBlockMeta(step.exercise.id, sectionQuestion.id, {
            explanationShown: true,
          })
        }
      }

      const fieldContent = collectSectionHelpContent(step.group.blocks, action)
      const updateStage = (nextStage: HelpStage) =>
        setSectionHelp((prev) => ({
          ...prev,
          [stepKey]: {
            hintStage: action === 'hint' ? nextStage : current.hintStage,
            explainStage: action === 'explain' ? nextStage : current.explainStage,
          },
        }))

      if (stage === 'idle' && fieldContent) {
        // Reformat authored content before posting so admin-written strings
        // get the same visual rhythm as AI replies — each sentence on its
        // own line, every math expression promoted to block form so it
        // picks up the muted `math-long` background in the chat bubble.
        append({
          key: `authored-${action}-${stepKey}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          kind: 'chat-assistant',
          text: formatAuthoredChatContent(fieldContent),
        })
        // A guest trial has no AI follow-up, so the chip is used up.
        updateStage(guestTrial ? 'ai-asked' : 'field-shown')
        return
      }
      if (guestTrial) return

      if (stage === 'field-shown' && fieldContent) {
        const template = action === 'hint' ? hintFollowUpTemplate : explainFollowUpTemplate
        chat.requestCorrection(template.replace('{previous}', fieldContent))
        updateStage('ai-asked')
        return
      }

      // Idle + no authored content → generic AI call, lock the chip.
      chat.requestCorrection(action === 'hint' ? hintPrompt : explainPrompt)
      updateStage('ai-asked')
    },
    [
      advanceNow,
      append,
      cancelPendingAdvance,
      chat,
      explainFollowUpTemplate,
      explainPrompt,
      guestTrial,
      hintFollowUpTemplate,
      hintPrompt,
      lessonId,
      sectionHelp,
      walker,
    ],
  )

  const activeStepHelp = walker.currentStepKey ? sectionHelp[walker.currentStepKey] : undefined
  // A guest trial only has the authored hint / explanation; without one the chip stays off.
  const activeStepBlocks = walker.currentStep?.group.blocks ?? []
  const lacksGuestHelp = (action: 'hint' | 'explain') =>
    guestTrial !== null && !collectSectionHelpContent(activeStepBlocks, action)
  const activeHintDisabled = activeStepHelp?.hintStage === 'ai-asked' || lacksGuestHelp('hint')
  const activeExplainDisabled =
    activeStepHelp?.explainStage === 'ai-asked' || lacksGuestHelp('explain')

  // Task-5 review-offer buttons. Both go through the walker so the mode
  // transition + emission stays in one place.
  const handleReviewYes = useCallback(() => {
    walker.startReview()
  }, [walker])
  const handleReviewEnd = useCallback(() => {
    walker.completeLesson()
  }, [walker])

  // Task-9 summary card. Everything the lesson-complete bubble needs is
  // computed here on the terminator render — localStorage reads are cheap
  // and happen at most once per lesson-complete emission.
  const tierSlug = useMemo<TierSlug>(
    () => getUserTierSlug(user as { currentTier?: string | null } | null),
    [user],
  )
  // Stats + reviewable-count read directly from localStorage per render.
  // Previously these were useMemo'd on `[cappedExercises]` — a stable dep,
  // so the memos ran ONCE at mount (when nothing was answered yet) and
  // never again, bottom-lining every summary card at `0/N alone`. Dropping
  // the memo trades ~N trivial localStorage reads per render for correct
  // counts; the component only renders at lesson-end + a few review-mode
  // boundaries, so the cost is negligible.
  const summaryStats: LessonStats = computeLessonStats(cappedExercises)
  const summaryOutcome: LessonOutcome = classifyLessonOutcome(summaryStats)
  const summaryElapsedMinutes = useMemo(() => {
    const started = getLessonStartedAt()
    const diffMs = Math.max(0, Date.now() - started)
    return Math.max(1, Math.floor(diffMs / 60_000))
  }, [getLessonStartedAt])
  const summaryMoneySaved = useMemo(() => computeMoneySaved(TIER_PRICE_ILS[tierSlug]), [tierSlug])
  // Suppress the review CTA on the summary card after the student has
  // already been through review mode once — otherwise the button would
  // loop them straight back into the same slice.
  const summaryReviewableCount = walker.hasReviewed
    ? 0
    : cappedExercises.reduce((acc, exercise) => {
        const groups = getExerciseBlockGroups(exercise)
        for (const group of groups) {
          if (isSectionEligibleForReview(exercise, group)) acc += 1
        }
        return acc
      }, 0)

  // Next-lesson URL + title are computed here so the summary card can show
  // "Next lesson: {title}" on its primary CTA when the course has another
  // lesson of the same type queued up. See the handleSummaryFinish block
  // below for the routing side.
  const params = useParams<{ courseSlug?: string }>()
  const router = useRouterWithLoading()
  const courseSlug = typeof params?.courseSlug === 'string' ? params.courseSlug : null
  const nextLessonHref =
    nextSameTypeLesson?.slug && nextSameTypeLesson.chapterSlug && courseSlug
      ? `/courses/${courseSlug}/chapters/${nextSameTypeLesson.chapterSlug}/lessons/${nextSameTypeLesson.slug}`
      : null
  const nextLessonTitle = nextSameTypeLesson?.title ?? null

  const summaryCopy = useMemo<LessonSummaryCopy>(() => {
    const title = t(`chatViewSummaryOutcomeTitle.${summaryOutcome}`)
    const assessment = t(`chatViewSummaryAssessmentBody.${summaryOutcome}`)
    return {
      eyebrow: t('chatViewSummaryEyebrow'),
      outcomeTitle: title,
      sectionsLabel: (count) => t('chatViewSummarySectionsLabel').replace('{count}', String(count)),
      elapsedLabel: (minutes) =>
        t('chatViewSummaryElapsedLabel').replace('{minutes}', String(minutes)),
      moneyLabel: t('chatViewSummaryMoneyLabel'),
      moneyAmount: (ils) => t('chatViewSummaryMoneyAmount').replace('{ils}', String(ils)),
      moneyNote: t('chatViewSummaryMoneyNote'),
      moneyAllIncluded: t('chatViewSummaryMoneyAllIncluded'),
      independenceLabel: t('chatViewSummaryIndependenceLabel'),
      independencePercent: (percent) =>
        t('chatViewSummaryIndependencePercent').replace('{percent}', String(percent)),
      independenceNote: (count, total) =>
        t('chatViewSummaryIndependenceNote')
          .replace('{count}', String(count))
          .replace('{total}', String(total)),
      breakdownAlone: t('chatViewSummaryBreakdownAlone'),
      breakdownWithHelp: t('chatViewSummaryBreakdownWithHelp'),
      breakdownSkipped: t('chatViewSummaryBreakdownSkipped'),
      breakdownWrong: t('chatViewSummaryBreakdownWrong'),
      assessmentHeading: t('chatViewSummaryAssessmentHeading'),
      assessmentBody: assessment,
      reviewCta: (count) => t('chatViewSummaryReviewCta').replace('{count}', String(count)),
      finishCta: t('chatViewSummaryFinishCta'),
      // When there's a next lesson of the same type, show its title under
      // the "next lesson" caption. Falls back to a plain finish label when
      // the student is at the end of the track.
      nextLessonLabel: nextLessonTitle
        ? t('chatViewSummaryNextLessonCta').replace('{title}', nextLessonTitle)
        : null,
      nextLessonCaption: t('chatViewSummaryNextLessonCaption'),
      footerNote: t('chatViewSummaryFooterNote'),
    }
  }, [nextLessonTitle, summaryOutcome, t])

  const handleSummaryFinish = useCallback(() => {
    // Prefer the next-lesson route when available so finishing a learning
    // lesson slides straight into the next learning lesson. Falls back to
    // the course index when there is no next lesson of this type.
    if (nextLessonHref) {
      router.push(nextLessonHref)
      return
    }
    router.push(courseSlug ? `/courses/${courseSlug}` : '/study')
  }, [courseSlug, nextLessonHref, router])

  const quickActionLabels = useMemo(
    () => ({
      hint: t('chatViewChipHint'),
      explain: t('chatViewChipExplain'),
      skip: t('chatViewChipSkip'),
      skipExercise: t('chatViewChipSkipExercise'),
    }),
    [t],
  )

  // Task-3 retry hint. The CTA lives inside ChatQuestionSelectBubble (shown
  // only after the first wrong attempt on a 3+ option MCQ); when the student
  // taps it, this handler composes a hint-flavored prompt that references the
  // specific wrong choice + correct answer and fires an invisible-user chat
  // request. The teacher-AI reply lands as the next assistant bubble. The CTA
  // auto-hides after one tap — see hintShown persistence in the bubble.
  const retryHintLabel = t('chatViewRetryHintCta')

  // Bundle i18n'd error strings for validateFreeResponseOnServer in one memo
  // so the identity stays stable across renders — ChatFreeResponseBubble
  // puts this in a useCallback dep list, so a fresh object every render
  // would thrash its submit handler.
  const freeResponseValidationErrors = useMemo<ValidationErrorMessages>(
    () => ({
      invalidAnswerType: t('chatViewValidationInvalidAnswerType'),
      selectTrueFalse: t('chatViewValidationSelectTrueFalse'),
      noCorrectAnswer: t('chatViewValidationNoCorrectAnswer'),
      selectAnAnswer: t('chatViewValidationSelectAnswer'),
      enterAnAnswer: t('chatViewValidationEnterAnswer'),
      unknownVariant: t('chatViewValidationUnknownVariant'),
      validationFailed: t('chatViewValidationFailed'),
      validationError: t('chatViewValidationError'),
      connectionError: t('chatViewValidationConnectionError'),
    }),
    [t],
  )
  const handleHintRequest = useCallback(
    (_blockId: string, wrongChoiceText: string, correctChoiceText: string) => {
      const prompt = t('chatViewHintPromptWithChoice')
        .replace('{choice}', wrongChoiceText)
        .replace('{correct}', correctChoiceText)
      chat.requestCorrection(prompt)
    },
    [chat, t],
  )

  // Narration is click-only. Each TeacherBubble exposes an `onSpeak` button
  // (wired below to `tts.speak(...)`) so the student decides when to hear a
  // line. Auto-playing on entry arrival was removed per product request —
  // recordings stay available on demand.

  // Gate the exercise stream behind the welcome bubble so the chat view opens
  // on a single teacher message + Continue, matching the "message, press
  // continue, first exercise" flow Shay specced. Reset flows re-mount the
  // runner via `onExit`, so this state naturally returns to `false`.
  // A `?block=` link (e.g. back from sign-in after a guest trial) skips the
  // welcome so the student lands on the linked exercise and carries on.
  const [hasAcknowledgedWelcome, setHasAcknowledgedWelcome] = useState(
    () => linkedExerciseIndex !== null && linkedExerciseIndex < cappedExercises.length,
  )
  const acknowledgeWelcome = useCallback(() => setHasAcknowledgedWelcome(true), [])

  useEffect(() => {
    // A new exercise / section (after Continue / skip) pins its first block
    // to the top so the student sees the intro or prompt first — see
    // pinScrollAnchor for why a single scrollIntoView overshoots. Everything
    // else (feedback, chat replies) keeps scrolling to the end.
    // The stream is hidden until the welcome is acknowledged, so the resume
    // seed's anchor is held until then — otherwise a returning student lands
    // at the top of their replayed progress instead of their current section.
    if (!hasAcknowledgedWelcome) {
      scrollRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
      return
    }
    const anchorKey = scrollAnchorRef.current?.key
    scrollAnchorRef.current = null
    const anchorEl = anchorKey
      ? document.querySelector(`[data-scroll-anchor="${CSS.escape(anchorKey)}"]`)
      : null
    if (anchorEl) return pinScrollAnchor(anchorEl, streamRef.current, scrollerRef.current)
    scrollRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [appendTick, hasAcknowledgedWelcome])

  // Bridge for the notebook's "Check solution" button. The `<Notebook>`
  // dispatches an `ask-action` CustomEvent (same contract as the Ask
  // page); we upload the PNG data URL via the shared `uploadDataUrlAsMedia`
  // helper and hand the resulting media id to `chat.requestWithMedia`, so
  // the tutor's reply lands in the stream comparing the drawing against
  // the current section. No student bubble is shown — the tap on Check
  // isn't an utterance, matching the Ask-page pattern.
  // Destructure only the piece we actually need so the effect below doesn't
  // detach + re-attach on every unrelated `chat` object change (identity
  // shifts whenever `isSending` flips).
  const { requestWithMedia } = chat
  const chatErrorText = t('chatViewChatError')
  useEffect(() => {
    if (guestTrial) return
    const handler = async (e: Event) => {
      // `ask-action` is a bare CustomEvent on `window`; anything on the page
      // could dispatch a plain Event with no `.detail`. Guard before use.
      const detail = (e as CustomEvent).detail as
        { type?: string; title?: string; imageData?: string } | null | undefined
      if (!detail || detail.type !== 'check' || !detail.imageData) return

      try {
        const mediaId = await uploadDataUrlAsMedia(detail.imageData, 'notebook.png')
        requestWithMedia(
          `The student drew a solution on the notebook canvas for "${detail.title ?? 'this exercise'}". Look at the attached image and tell them whether their approach and answer look correct. Be encouraging and supportive.`,
          [mediaId],
        )
      } catch (error) {
        logger.error({ err: error }, 'Notebook check-solution upload failed')
        append({
          key: `e-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          kind: 'chat-error',
          text: chatErrorText,
        })
      }
    }
    window.addEventListener('ask-action', handler)
    return () => window.removeEventListener('ask-action', handler)
  }, [guestTrial, requestWithMedia, append, chatErrorText])

  const handleReset = useCallback(() => {
    cancelPendingAdvance()
    tts.cancel()
    // Wipe persistence BEFORE remount — the fresh ActiveChat reads
    // localStorage during its first render via useState lazy-init, so an
    // uncleared entry would resurrect the walker at the just-reset position.
    // Also drop every exercise's answers + solved-outcome bundle for this
    // lesson; otherwise the student lands on exercise 1 section 1 with the
    // previous run's green checkmarks still painted on the question cards.
    clearProgress()
    exercises.forEach((ex) => {
      clearExerciseState(ex.id)
      // Task-5 review-mode state lives in a sibling localStorage namespace.
      // Reset wipes both so the next pass starts truly empty.
      clearExerciseState(`review-${ex.id}`)
    })
    clearExerciseState(lessonContentStorageId(lessonId))
    onExit()
  }, [cancelPendingAdvance, clearProgress, exercises, lessonId, onExit, tts])

  // The LessonMenu dropdown's restart entry (published from
  // ChatLessonView) fires `CHAT_LESSON_RESET_EVENT` instead of calling a
  // prop callback, so the reset logic can stay here where every hook it
  // needs is already in scope. Keep the handler in a ref so the listener
  // identity stays stable across renders.
  const resetRef = useRef(handleReset)
  resetRef.current = handleReset
  useEffect(() => {
    const handler = () => resetRef.current()
    window.addEventListener(CHAT_LESSON_RESET_EVENT, handler)
    return () => window.removeEventListener(CHAT_LESSON_RESET_EVENT, handler)
  }, [])

  const showContinueButton = hasAcknowledgedWelcome && !walker.isComplete && entries.length > 0

  // Given-data blocks for the current EXERCISE — top-level only (pre-section
  // content.blocks) with answer-required blocks filtered out via the same
  // `isAnswerRequired` predicate the walker uses for its intro entry.
  // Sharing the predicate keeps the floating pill and the inline amber
  // card in lockstep across future block-type additions.
  const currentExerciseGivenDataBlocks = useMemo<ContentBlock[]>(() => {
    const exercise = walker.currentStep?.exercise
    if (!exercise) return []
    const topLevel = getExerciseBlockGroups(exercise).find((g) => g.sectionIndex === null)
    if (!topLevel) return []
    return topLevel.blocks.filter((b: ContentBlock) => !isAnswerRequired(b))
  }, [walker.currentStep?.exercise])
  const currentExerciseKey = walker.currentStep?.exercise.id ?? ''

  return (
    <>
      <main
        ref={scrollerRef}
        className="flex-1 overflow-y-auto bg-muted px-2 pt-14 pb-24 md:px-6 md:pt-20 md:pb-32"
      >
        <div
          ref={streamRef}
          className="w-full md:w-[80%] max-w-5xl mx-auto flex flex-col gap-content-gap-lg px-1 md:px-0"
          dir="rtl"
        >
          {lessonContentBlocks.length > 0 && (
            <LessonContentBubble
              lessonId={lessonId}
              blocks={lessonContentBlocks}
              mediaMap={mediaMap}
            />
          )}
          <TeacherBubble
            text={t('chatWelcome')}
            onSpeak={() => tts.speak(t('chatWelcome'))}
            speaking={tts.speaking}
            muted={tts.muted}
            ttsSupported={tts.supported}
          />
          {!hasAcknowledgedWelcome && (
            <ContinueButton disabled={false} isEnd={false} onClick={acknowledgeWelcome} />
          )}
          {hasAcknowledgedWelcome &&
            entries.map((entry) => (
              <StreamEntryView
                key={entry.key}
                entry={entry}
                isActive={entry.key === activeStepKey}
                lessonId={lessonId}
                mediaMap={mediaMap}
                tts={tts}
                onOutcome={handleOutcome}
                onQuickAction={handleQuickAction}
                onHintRequest={chat.isQuotaExhausted || guestTrial ? undefined : handleHintRequest}
                retryHintLabel={retryHintLabel}
                quickActionLabels={quickActionLabels}
                quickActionsDisabled={chat.isSending}
                hintDisabled={activeHintDisabled}
                explainDisabled={activeExplainDisabled}
                freeResponsePlaceholder={t('chatViewAnswerPlaceholder')}
                freeResponseSendLabel={t('chatViewCheckLabel')}
                freeResponsePendingLabel={t('chatViewFreeResponsePending')}
                freeResponseNotCheckedLabel={t('chatViewFreeResponseNotChecked')}
                freeResponseValidationErrors={freeResponseValidationErrors}
                isQuotaExhausted={chat.isQuotaExhausted}
                introPrefix={t('chatViewIntroPrefix')}
                // No token window on the card: the daily chat-message cap tripped.
                quotaExhaustedBodyFallback={t('chatQuotaMessagesBody')}
                quotaExhaustedBodyDaily={t('chatViewQuotaExhaustedBodyDaily')}
                quotaExhaustedBodyMonthly={t('chatViewQuotaExhaustedBodyMonthly')}
                quotaContinueLabel={t('chatViewQuotaContinueCta')}
                currentTier={tierSlug}
                reviewOfferBody={t('chatViewReviewOfferBody')}
                reviewYesLabel={t('chatViewReviewYesCta')}
                reviewEndLabel={t('chatViewReviewEndCta')}
                onReviewYes={handleReviewYes}
                onReviewEnd={handleReviewEnd}
                summaryProps={{
                  lessonTitle,
                  outcome: summaryOutcome,
                  stats: summaryStats,
                  elapsedMinutes: summaryElapsedMinutes,
                  moneySavedIls: summaryMoneySaved,
                  reviewableCount: summaryReviewableCount,
                  copy: summaryCopy,
                  onReview: handleReviewYes,
                  onFinish: handleSummaryFinish,
                }}
              />
            ))}
          {showContinueButton && (
            <ContinueButton disabled={chat.isSending} isEnd={false} onClick={advanceNow} />
          )}
          <div ref={scrollRef} className="h-4" />
        </div>
      </main>

      {!guestTrial && (
        <ChatInputDock
          isSending={chat.isSending}
          isQuotaExhausted={chat.isQuotaExhausted}
          placeholder={t('chatViewInputPlaceholder')}
          sendLabel={t('chatViewSendLabel')}
          onSubmit={chat.send}
        />
      )}

      <ChatLessonProgress
        stepIndex={walker.stepCursor}
        currentExerciseOrdinal={walker.currentExerciseOrdinal}
        totalExercises={walker.totalExercises}
        lessonTitle={lessonTitle}
        exerciseLabel={t('chatViewProgressExercise')}
      />

      <GivenDataFloating
        blocks={currentExerciseGivenDataBlocks}
        mediaMap={mediaMap}
        exerciseKey={currentExerciseKey}
        showLabel={t('chatViewGivenDataShow')}
        hideLabel={t('chatViewGivenDataHide')}
        title={t('chatViewGivenDataTitle')}
        emptyLabel={t('chatViewGivenDataEmpty')}
      />

      {/* No global notebook FAB — each question block owns its own
          notebook via `QuestionCard.notebookContextTitle`. The
          ask-action listener above still picks up their dispatches. */}
    </>
  )
}

interface StreamEntryViewProps {
  entry: StreamEntry
  /** True only for the walker's current step. Locks stale scroll-back bubbles. */
  isActive: boolean
  lessonId: string
  mediaMap?: Record<string, Media>
  tts: ReturnType<typeof useBrowserTTS>
  onOutcome: (sectionKey: string, outcome: SectionOutcome) => void
  onQuickAction: (action: 'hint' | 'explain' | 'skip' | 'skipExercise') => void
  /**
   * Task-3 retry hint callback. Undefined when the student's chat quota is
   * exhausted (Task 7) — the question-level hint CTA relies on this prop's
   * presence to decide whether to render, so dropping it there auto-hides
   * the hint on retry sections.
   */
  onHintRequest?: (blockId: string, wrongChoiceText: string, correctChoiceText: string) => void
  retryHintLabel: string
  quickActionLabels: { hint: string; explain: string; skip: string; skipExercise: string }
  quickActionsDisabled: boolean
  /** Forwarded to the active section's chips so a used-up chip stays disabled. */
  hintDisabled: boolean
  explainDisabled: boolean
  freeResponsePlaceholder: string
  freeResponseSendLabel: string
  introPrefix: string
  /** Copy + CTAs for the one-time quota-exhausted card. The three body
   *  variants are pre-resolved so StreamEntryView stays `t()`-free; the
   *  switch below picks one based on `entry.exceededWindow`. */
  quotaExhaustedBodyFallback: string
  quotaExhaustedBodyDaily: string
  quotaExhaustedBodyMonthly: string
  quotaContinueLabel: string
  /** Current tier of the signed-in student — drives which upsell tiers the
   *  quota card offers (basic → advanced+premium, advanced → premium only,
   *  premium → no upsell block). */
  currentTier: TierSlug
  /** Task-5 review-offer card copy + handlers. */
  reviewOfferBody: string
  reviewYesLabel: string
  reviewEndLabel: string
  onReviewYes: () => void
  onReviewEnd: () => void
  /** Task-4 free-response i18n + quota flag — forwarded to ExerciseSectionBubble. */
  freeResponsePendingLabel: string
  freeResponseNotCheckedLabel: string
  freeResponseValidationErrors: FreeResponseValidationErrors
  isQuotaExhausted: boolean
  /** Task-9 lesson-summary card data + handlers. Computed by the runner on
   *  each render — localStorage reads cheap, happens at most once per
   *  lesson-complete emission. */
  summaryProps: {
    lessonTitle: string
    outcome: LessonOutcome
    stats: LessonStats
    elapsedMinutes: number
    moneySavedIls: number
    reviewableCount: number
    copy: LessonSummaryCopy
    onReview: () => void
    onFinish: () => void
  }
}

type FreeResponseValidationErrors = ValidationErrorMessages

function StreamEntryView({
  entry,
  isActive,
  lessonId,
  mediaMap,
  tts,
  onOutcome,
  onQuickAction,
  onHintRequest,
  retryHintLabel,
  quickActionLabels,
  quickActionsDisabled,
  hintDisabled,
  explainDisabled,
  freeResponsePlaceholder,
  freeResponseSendLabel,
  introPrefix,
  quotaExhaustedBodyFallback,
  quotaExhaustedBodyDaily,
  quotaExhaustedBodyMonthly,
  quotaContinueLabel,
  currentTier,
  reviewOfferBody,
  reviewYesLabel,
  reviewEndLabel,
  onReviewYes,
  onReviewEnd,
  freeResponsePendingLabel,
  freeResponseNotCheckedLabel,
  freeResponseValidationErrors,
  isQuotaExhausted,
  summaryProps,
}: StreamEntryViewProps) {
  // Given-data sketches (geometry / axis) stack below their text on mobile.
  const isMobile = useMediaQuery(MOBILE_QUERY)
  const guestTrial = useGuestTrial()
  switch (entry.kind) {
    case 'exercise-intro': {
      const label = entry.title
        ? `${introPrefix} ${entry.ordinal}: ${entry.title}`
        : `${introPrefix} ${entry.ordinal}`
      const givenDataBlocks = entry.givenDataBlocks ?? []
      // Scroll anchor for a new exercise — same contract as the section's.
      return (
        <div
          data-scroll-anchor={entry.key}
          className="flex flex-col gap-content-gap scroll-mt-14 md:scroll-mt-20"
        >
          <TeacherBubble
            text={label}
            onSpeak={() => tts.speak(label)}
            speaking={tts.speaking}
            muted={tts.muted}
            ttsSupported={tts.supported}
          />
          {givenDataBlocks.length > 0 && (
            <div className="rounded-2xl border border-warning/30 bg-warning/8 p-card-padding-sm shadow-elevation-1">
              <QuestionHeaderBadges exerciseOrdinal={entry.ordinal}>
                <ExerciseRenderer
                  groups={[{ blocks: givenDataBlocks, sectionIndex: null }]}
                  mediaMap={mediaMap ?? EMPTY_MEDIA_MAP}
                  lessonId={lessonId}
                  showCheckAnswer={false}
                  showExerciseNumber={false}
                  questionCardVariant="flat"
                  attachmentAfterPrompt={isMobile}
                />
              </QuestionHeaderBadges>
            </div>
          )}
        </div>
      )
    }
    case 'exercise-section':
      // `data-scroll-anchor` is the runner's scroll anchor for a newly emitted
      // section; scroll-mt matches <main>'s top padding so the prompt clears
      // the floating progress pill. The extra top margin sets each section
      // apart from the feedback bubbles of the one before it.
      return (
        <div data-scroll-anchor={entry.key} className="mt-content-gap scroll-mt-14 md:scroll-mt-20">
          <ExerciseSectionBubble
            exercise={entry.exercise}
            ordinal={entry.ordinal}
            group={entry.group}
            questionLabels={entry.questionLabels}
            questionCount={entry.questionCount}
            lessonId={lessonId}
            mediaMap={mediaMap}
            speaking={tts.speaking}
            muted={tts.muted}
            ttsSupported={tts.supported}
            isActive={isActive}
            sectionKey={entry.key}
            storageIdOverride={entry.storageIdOverride}
            onOutcome={onOutcome}
            onQuickAction={onQuickAction}
            onHintRequest={onHintRequest}
            retryHintLabel={retryHintLabel}
            quickActionLabels={quickActionLabels}
            quickActionsDisabled={quickActionsDisabled}
            hintDisabled={isActive ? hintDisabled : false}
            explainDisabled={isActive ? explainDisabled : false}
            freeResponsePlaceholder={freeResponsePlaceholder}
            freeResponseSendLabel={freeResponseSendLabel}
            freeResponsePendingLabel={freeResponsePendingLabel}
            freeResponseNotCheckedLabel={freeResponseNotCheckedLabel}
            freeResponseValidationErrors={freeResponseValidationErrors}
            isQuotaExhausted={isQuotaExhausted}
          />
        </div>
      )
    case 'chat-user':
      return <StudentBubble text={entry.text} isCorrect={entry.isCorrect} />
    case 'chat-assistant':
      return (
        <TeacherBubble
          text={entry.text}
          onSpeak={() => tts.speak(entry.text)}
          speaking={tts.speaking}
          muted={tts.muted}
          ttsSupported={tts.supported}
        />
      )
    case 'chat-pending':
      return <PendingBubble />
    case 'chat-error':
      return <TeacherBubble text={entry.text} variant="correction" />
    case 'lesson-complete':
      return (
        <LessonSummaryCard
          lessonTitle={summaryProps.lessonTitle}
          outcome={summaryProps.outcome}
          stats={summaryProps.stats}
          elapsedMinutes={summaryProps.elapsedMinutes}
          moneySavedIls={summaryProps.moneySavedIls}
          reviewableCount={summaryProps.reviewableCount}
          copy={summaryProps.copy}
          onReview={summaryProps.onReview}
          onFinish={summaryProps.onFinish}
        />
      )
    case 'tier-lock':
      return guestTrial ? <GuestTrialLockCard /> : <TierLockBubble />
    case 'skipped-marker':
      return <SkippedMarker />
    case 'quota-exhausted': {
      const bodyText =
        entry.exceededWindow === 'daily'
          ? quotaExhaustedBodyDaily
          : entry.exceededWindow === 'monthly'
            ? quotaExhaustedBodyMonthly
            : quotaExhaustedBodyFallback
      return (
        <QuotaExhaustedCard
          bodyText={bodyText}
          continueLabel={quotaContinueLabel}
          currentTier={currentTier}
        />
      )
    }

    case 'review-offer':
      return (
        <ReviewOfferCard
          bodyText={reviewOfferBody}
          yesLabel={reviewYesLabel}
          endLabel={reviewEndLabel}
          onYes={onReviewYes}
          onEnd={onReviewEnd}
        />
      )
  }
}
