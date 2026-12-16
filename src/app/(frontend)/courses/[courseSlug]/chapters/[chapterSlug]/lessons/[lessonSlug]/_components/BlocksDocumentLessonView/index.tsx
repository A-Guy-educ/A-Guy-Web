/**
 * BlocksDocumentLessonView
 *
 * Renders a lesson's exercises as a single scroll-style document (the "Scroll
 * tab"). Each exercise's structured blocks (`exercise.content.blocks`) are
 * laid out worksheet-style via ExerciseWorksheet — same source of truth as
 * the Interactive tab, just non-interactive and styled as a clean card.
 *
 * Solutions (fullSolution/solution) from question blocks are collected into
 * the chat's answers tool (the desktop rail, or the "+" menu on mobile).
 *
 * Text alignment is locale-aware: right-aligned for Hebrew (RTL), left-aligned
 * for English (LTR).
 */

'use client'

import React, { useMemo } from 'react'
import { cn } from '@/infra/utils/ui'
import type { MediaItem } from '@/infra/llm/exercise-context'
import {
  ExerciseWorksheet,
  WORKSHEET_LINE_HEIGHT,
} from '@/ui/web/exerciserenderer/ExerciseWorksheet'
import { RichTextRenderer } from '@/ui/web/exerciserenderer/blocks/RichTextRenderer'
import { useLocale } from '@/ui/web/providers/I18n'
import type { Exercise, FormulaSheet, Media as MediaType } from '@/infra/types/content'
import type { ContentBlock } from '@/infra/types/exercise'
import type { QuestionBlock, InlineRichText, RichTextBlock } from '@/ui/web/exerciserenderer/types'
import { ExerciseWorkspace } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/exercises/[exerciseSlug]/_components/ExerciseWorkspace'
import { getExerciseBlockGroups } from '@/lib/exercises/getExerciseBlocks'
import { computeQuestionLabels } from '@/lib/exercises/computeSectionLabels'
import { useCurrentUser } from '@/client/hooks/useCurrentUser'
import { GUEST_VIEWER, clampToLearningExerciseGate, getUserTierSlug } from '@/lib/tiers'
import { useGuestTrial } from '@/ui/web/guest-trial/GuestTrialContext'
import { GuestTrialLockCard } from '@/ui/web/guest-trial/GuestTrialLockCard'
import { LessonNotebookPane } from '@/ui/web/notebook/LessonNotebookPane'
import { CUT_BLOCK_ATTR, CopyBlockButton } from '@/ui/web/notebook/RegionCut/CopyBlockButton'
import { useMediaQuery } from '@/client/hooks/useMediaQuery'
import { ChatInterface } from '@/ui/web/chat'
import { InlineLessonMenu, LessonViewerBar } from '@/ui/web/lesson-menu'
import { ScrollSheetPreview } from './ScrollSheetPreview'
import { TierLockBubble } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/ChatLessonView/bubbles/TierLockBubble'
import {
  SCROLL_EXERCISE_ATTR,
  buildScrollExerciseContexts,
  useScrollExerciseBroadcast,
} from './useScrollExerciseBroadcast'

type WorksheetGroups = React.ComponentProps<typeof ExerciseWorksheet>['groups']

interface BlocksDocumentLessonViewProps {
  lessonTitle: string
  backUrl: string
  /** Enables the student's lesson notebook (signed-in students only). */
  lessonId?: string
  exercises: Exercise[]
  mediaMap?: Record<string, MediaType>
  /** Optional element rendered at the top of the primary pane (e.g. tab bar). */
  headerSlot?: React.ReactNode
  /** Mount the lesson chat beside the worksheet. */
  showChat?: boolean
  /** Conversation scope for the chat; defaults to `lessonId`. */
  chatLessonId?: string
  formulaSheet?: FormulaSheet | null
  /** The lesson's own formulas text; the chat's formulas tool shows it when there is no sheet. */
  formulas?: string | null
  /**
   * 1-based position in the user's opened learning lessons — same free-tier
   * exercise gate as the chat view. Exercises past the gate (and their
   * solutions) are not rendered; a tier-lock card (sign-in card in a guest
   * trial) takes their place. `null` disables the tier cap.
   */
  lessonLearningIndex?: number | null
  /** The lesson's own content blocks (`lesson.content`), rendered under the title before the exercises. */
  lessonContentBlocks?: ContentBlock[]
}

function getGroups(exercise: Exercise): WorksheetGroups {
  return getExerciseBlockGroups(exercise)
}

/**
 * Flatten a worksheet's block groups down to the blocks themselves so the
 * existing solution-collection pass can iterate question blocks in render
 * order without caring about section boundaries.
 */
function flattenGroups(
  groups: WorksheetGroups,
): import('@/ui/web/exerciserenderer/types').ContentBlock[] {
  const out: import('@/ui/web/exerciserenderer/types').ContentBlock[] = []
  for (const group of groups) {
    for (const block of group.blocks) out.push(block)
  }
  return out
}

type ExerciseSolutionEntry = {
  exerciseId: string
  exerciseLabel: string
  exerciseTitle?: string | null
  solutions: { blockId: string; subLabel: string | null; content: InlineRichText }[]
}

const QUESTION_BLOCK_TYPES = new Set([
  'question_select',
  'question_free_response',
  'question_table',
  'question_proof',
  'question_matching',
  'question_equation',
  'question_algebra',
  'question_geometry',
  'question_axis',
])

/**
 * Collects solutions grouped by exercise. Exercise numbering matches the
 * exercise's position in the lesson (1-based) regardless of whether earlier
 * exercises had solutions, so the solution number lines up with the exercise
 * the student is reading.
 *
 * Sub-labels reuse the exercise's per-question labels (from
 * `computeQuestionLabels`) so the solution list mirrors the labels the
 * student saw on the worksheet — `סעיף ד3` in the exercise shows as `ד3.`
 * in the solutions, not `א./ב./ג.` from an independent counter. A single
 * solution per exercise still renders without a sub-label.
 */
function getSolutionsByExercise(
  exercises: Exercise[],
  locale: string | null | undefined,
): ExerciseSolutionEntry[] {
  const isRtl = locale?.toLowerCase().startsWith('he') ?? false
  const entries: ExerciseSolutionEntry[] = []

  exercises.forEach((exercise, exerciseIdx) => {
    const groups = getGroups(exercise)
    // Match the worksheet's label set exactly — geometry / axis are
    // unlabeled diagrams there, so their solutions render without a
    // sub-label (falling into the same rendering path as a single-
    // solution exercise, which also skips the sub-label).
    const questionLabels = computeQuestionLabels(groups, isRtl)
    const blocks = flattenGroups(groups)
    const exerciseSolutions: ExerciseSolutionEntry['solutions'] = []

    for (const block of blocks) {
      if (!QUESTION_BLOCK_TYPES.has(block.type)) continue
      const q = block as QuestionBlock
      const sol =
        (q as { fullSolution?: InlineRichText }).fullSolution ??
        (q as { solution?: InlineRichText }).solution
      if (!sol) continue
      exerciseSolutions.push({ blockId: q.id, subLabel: null, content: sol })
    }

    if (exerciseSolutions.length === 0) return

    const subLabeled = exerciseSolutions.map((s) => {
      if (exerciseSolutions.length === 1) return { ...s, subLabel: null }
      const label = questionLabels.get(s.blockId)
      return { ...s, subLabel: label ? `${label}.` : null }
    })

    entries.push({
      exerciseId: exercise.id,
      exerciseLabel: `${exerciseIdx + 1}.`,
      exerciseTitle: exercise.title,
      solutions: subLabeled,
    })
  })

  return entries
}

/** The collected solutions, shown in the chat's answers tool. */
function SolutionsList({ entries, dir }: { entries: ExerciseSolutionEntry[]; dir: 'ltr' | 'rtl' }) {
  return (
    <ol className="flex flex-col gap-content-gap-lg list-none p-card-padding-sm" dir={dir}>
      {entries.map((entry) => (
        <li key={entry.exerciseId} className="flex flex-col gap-content-gap-xs">
          <span className="font-bold text-primary">{entry.exerciseLabel}</span>
          <div className="flex flex-col gap-content-gap-xs ps-4">
            {entry.solutions.map((sol) => {
              const block: RichTextBlock = {
                id: `sol-${sol.blockId}`,
                type: 'rich_text',
                format: sol.content.format,
                value: sol.content.value,
                mediaIds: sol.content.mediaIds ?? [],
              }
              return (
                <div key={sol.blockId} className="flex gap-content-gap-xs">
                  {sol.subLabel && (
                    <span className="font-semibold text-foreground/80 shrink-0">
                      {sol.subLabel}
                    </span>
                  )}
                  <div className="prose prose-slate dark:prose-invert max-w-none text-foreground leading-relaxed flex-1">
                    <RichTextRenderer block={block} lineHeightClassName={WORKSHEET_LINE_HEIGHT} />
                  </div>
                </div>
              )
            })}
          </div>
        </li>
      ))}
    </ol>
  )
}

export function BlocksDocumentLessonView({
  lessonTitle,
  backUrl,
  lessonId,
  exercises,
  mediaMap,
  headerSlot,
  showChat = false,
  chatLessonId,
  formulaSheet,
  formulas,
  lessonLearningIndex = null,
  lessonContentBlocks = [],
}: BlocksDocumentLessonViewProps) {
  const locale = useLocale()
  const dir: 'ltr' | 'rtl' = locale?.toLowerCase().startsWith('he') ? 'rtl' : 'ltr'

  const { user } = useCurrentUser()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const tierSlug = getUserTierSlug(user as { currentTier?: string | null } | null)
  const guestTrial = useGuestTrial()
  // Memoized so the chat broadcast below only re-publishes when the
  // exercises actually change, not on every render.
  const visibleExercises = useMemo(
    () =>
      clampToLearningExerciseGate(
        guestTrial ? GUEST_VIEWER : { currentTier: tierSlug },
        lessonLearningIndex,
        exercises,
      ),
    [guestTrial, tierSlug, lessonLearningIndex, exercises],
  )
  const isLocked = visibleExercises.length < exercises.length

  const renderable = useMemo(
    () =>
      visibleExercises
        .map((exercise) => ({ exercise, groups: getGroups(exercise) }))
        .filter((entry) => entry.groups.some((group) => group.blocks.length > 0)),
    [visibleExercises],
  )

  // Tell the chat which exercise is on screen — this view has no PDF for
  // the server to attach, so without it the tutor can't see the exercise.
  const scrollExerciseContexts = useMemo(
    () =>
      buildScrollExerciseContexts(
        renderable,
        dir === 'rtl',
        mediaMap as Record<string, MediaItem> | undefined,
      ),
    [renderable, dir, mediaMap],
  )
  useScrollExerciseBroadcast(scrollExerciseContexts)

  const solutionEntries = getSolutionsByExercise(visibleExercises, locale)
  const lessonContentGroups: WorksheetGroups =
    lessonContentBlocks.length > 0 ? [{ blocks: lessonContentBlocks, sectionIndex: null }] : []

  // The grey gutter keeps the card off the screen edge on phones (at 4px the
  // exercises looked cut off at the sides). A sideways phone drops the gutter
  // and the card frame (landscape full screen).
  const worksheet = (
    <div className="flex-1 overflow-auto max-w-full bg-muted py-section-sm px-3 lg:px-6 landscape-fullscreen:bg-card landscape-fullscreen:p-0 print:bg-background print:overflow-visible print:p-0">
      {/* data-cut-surface: the worksheet card students copy exercises from. */}
      <div
        data-cut-surface=""
        className="mx-auto max-w-5xl rounded-xl border border-border bg-card shadow-elevation-1 overflow-hidden landscape-fullscreen:rounded-none landscape-fullscreen:border-0 landscape-fullscreen:shadow-none print:shadow-none print:border-0 print:rounded-none print:max-w-full"
      >
        <div
          className="px-3 py-5 font-serif sm:px-6 sm:py-section-md lg:px-9 max-w-full overflow-hidden"
          dir={dir}
        >
          {lessonTitle && (
            <h1
              className={cn(
                'mb-8 text-heading-xl font-bold text-foreground',
                dir === 'rtl' ? 'text-right' : 'text-left',
              )}
            >
              {lessonTitle}
            </h1>
          )}
          {lessonContentGroups.length > 0 && (
            <section className="mb-section-lg border-b-2 border-border pb-section-md">
              <ExerciseWorksheet
                groups={lessonContentGroups}
                mediaMap={mediaMap}
                hideLatexBlocks={false}
              />
            </section>
          )}
          <div className="flex flex-col">
            {renderable.map(({ exercise, groups }, idx) => (
              <section
                key={exercise.id}
                {...{ [SCROLL_EXERCISE_ATTR]: exercise.id, [CUT_BLOCK_ATTR]: '' }}
                className={cn(
                  'flex flex-col gap-content-gap',
                  idx > 0 && 'mt-section-lg border-t-2 border-border pt-section-md',
                )}
              >
                <div className="flex items-start gap-content-gap empty:hidden">
                  {exercise.title && (
                    <h2 className="text-heading-lg font-bold text-foreground">{exercise.title}</h2>
                  )}
                  <CopyBlockButton className="ms-auto" />
                </div>
                <ExerciseWorksheet groups={groups} mediaMap={mediaMap} hideLatexBlocks={false} />
              </section>
            ))}
          </div>

          {isLocked && (
            <div className="mt-section-md flex justify-center font-sans">
              {guestTrial ? <GuestTrialLockCard /> : <TierLockBubble />}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  // Desktop puts the lesson menu in the material's top bar; mobile keeps
  // the floating pills (ExerciseWorkspace decides which one renders).
  const menu = isDesktop ? <InlineLessonMenu lessonTitle={lessonTitle} backUrl={backUrl} /> : null
  const chatLesson = chatLessonId ?? lessonId

  return (
    <ExerciseWorkspace
      exerciseTitle={lessonTitle}
      backUrl={backUrl}
      menuPlacement="inline"
      landscapeFullscreen
      chatTools={{
        formulaSheet,
        formulas,
        answers:
          solutionEntries.length > 0 ? (
            <SolutionsList entries={solutionEntries} dir={dir} />
          ) : undefined,
        sheetPreview:
          renderable.length > 0 ? (
            <ScrollSheetPreview entries={renderable} mediaMap={mediaMap} dir={dir} />
          ) : undefined,
      }}
      primaryContent={
        <div className="flex h-full flex-col">
          {headerSlot}
          {user && lessonId ? (
            <LessonNotebookPane
              scope={{ kind: 'lesson', lessonId }}
              cutSource={{ kind: 'scroll', label: lessonTitle }}
              headerLeading={menu}
            >
              {worksheet}
            </LessonNotebookPane>
          ) : (
            <>
              {menu && <LessonViewerBar>{menu}</LessonViewerBar>}
              {worksheet}
            </>
          )}
        </div>
      }
      chatContent={
        showChat && chatLesson ? (
          <ChatInterface
            lessonId={chatLesson}
            translationNamespace="courses"
            showMathTools={true}
          />
        ) : null
      }
    />
  )
}
