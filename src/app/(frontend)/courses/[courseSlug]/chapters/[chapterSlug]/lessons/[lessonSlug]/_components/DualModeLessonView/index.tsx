/**
 * @fileType component
 * @domain lessons
 * @pattern dual-view
 * @ai-summary Tab-based lesson view supporting up to four tabs: Media (attached
 *             files), PDF (worksheet from exercise blocks), Interactive (exercise
 *             pager with answer UI), and Test (single scrollable page with
 *             batch answer checking). Media tab only appears when the lesson has
 *             attached files. Tab choice is persisted per lesson in localStorage.
 *             Both PDF and Interactive tabs read from `exercise.content.blocks` so
 *             admin edits flow to both.
 */

'use client'

import React, { useEffect, useMemo } from 'react'
import type { Exercise, FormulaSheet, Media as MediaType } from '@/infra/types/content'
import type { ContentBlock } from '@/infra/types/exercise'
import type { ResolvedLessonBlock } from '@/server/repos/queries/lesson-blocks'
import { LessonMenuProvider, type LessonMenuTab } from '@/ui/web/lesson-menu'
import { useTranslations } from '@/ui/web/providers/I18n'
import { BlocksDocumentLessonView } from '../BlocksDocumentLessonView'
import { ChatLessonView } from '../ChatLessonView'
import { ExercisesPager } from '../ExercisesPager'
import { MediaTabContent } from '../MediaTabContent'
import { TestViewRenderer } from '../TestViewRenderer'
import { useLessonViewMode, type LessonMode } from './useLessonViewMode'

/** Which interactive pager to render on the Interactive tab. */
type InteractiveSource =
  | {
      kind: 'blocks'
      blocks: ResolvedLessonBlock[]
      contentPageBodies?: Record<string, React.ReactNode>
      validFiles?: MediaType[]
    }
  | { kind: 'exercises'; exercises: Exercise[] }

interface DualModeLessonViewProps {
  lessonId: string
  lessonTitle: string
  backUrl: string
  courseSlug: string
  chapterSlug: string
  lessonSlug: string
  /** Grade bucket for progress storage — must be the lesson's course label, not the user's profile grade. */
  gradeLevel: string
  /** Exercises whose blocks feed both the PDF document and the Interactive pager. */
  exercises: Exercise[]
  interactive: InteractiveSource
  /** Attached media files — when present, a "Media" tab is shown as the first tab. */
  validFiles?: MediaType[]
  /** Markdown answer key for `validFiles`; fills the Media tab's final-answers tool. */
  answersFile?: MediaType | null
  mediaMap?: Record<string, MediaType>
  chatLessonId?: string
  showChat?: boolean
  formulaSheet?: FormulaSheet | null
  /** The lesson's own formulas text (`lesson.formulas`), for the chat's formulas tool. */
  lessonFormulas?: string | null
  /** Renderer modes enabled by the admin for this lesson. Defaults to all four. */
  visibleRenderers?: LessonMode[]
  initialExerciseIndex?: number
  /**
   * Exercise index from a `?block=N` link, as opposed to the Start/Continue
   * button. The chat view opens straight on it (the pager already opens at
   * `initialExerciseIndex`).
   */
  linkedExerciseIndex?: number | null
  initialMode?: LessonMode
  nextLesson?: { title?: string | null; slug?: string | null } | null
  /**
   * Chatview-only: next lesson of the SAME type (learning / practice / exam).
   * The summary card uses it to wire a "next lesson" button that stays on the
   * student's current track across chapter boundaries.
   */
  nextSameTypeLesson?: {
    slug: string | null
    title: string | null
    chapterSlug: string | null
  } | null
  /** 1-based position in the user's opened learning lessons (see page.tsx comment). */
  lessonLearningIndex?: number | null
  /**
   * The lesson's own content blocks (`lesson.content`). Shown at the top of
   * the Scroll (pdf) and Chat tabs only — never on the Media tab.
   */
  lessonContentBlocks?: ContentBlock[]
}

/**
 * Returns which tabs should be rendered, combining the admin toggle with the
 * data-presence guards for Media (needs attached files) and the exercise-
 * dependent tabs (pdf/interactive/test/chat all render exercise blocks, so
 * they're hidden when the lesson has no exercises — otherwise the student
 * sees an empty worksheet / chat with nothing to answer).
 *
 * - Media: shown only when `hasMedia` AND 'media' is in `visibleRenderers`.
 * - PDF / Interactive / Test / Chat: shown when their respective value is in
 *   `visibleRenderers` AND the lesson actually has exercises.
 * - When `visibleRenderers` is undefined, all four exercise tabs are allowed
 *   by default (backward compatible for lessons created before this feature
 *   existed); the exercise-presence guard still applies.
 */
export function getVisibleTabs(
  visibleRenderers: LessonMode[] | undefined,
  hasMedia: boolean,
  hasExercises: boolean,
): { media: boolean; pdf: boolean; interactive: boolean; test: boolean; chat: boolean } {
  // 'chat' is intentionally NOT in the default allowlist: v0 renders a
  // hardcoded demo script that has nothing to do with any real lesson topic,
  // so legacy lessons (no `visibleRenderers` set) must not surface it. Admins
  // opt in per lesson by adding 'chat' to `visibleRenderers`.
  const defaultAllowed: LessonMode[] = ['media', 'pdf', 'interactive', 'test']
  const allowed = visibleRenderers ?? defaultAllowed
  return {
    media: hasMedia && allowed.includes('media'),
    pdf: hasExercises && allowed.includes('pdf'),
    interactive: hasExercises && allowed.includes('interactive'),
    test: hasExercises && allowed.includes('test'),
    chat: hasExercises && allowed.includes('chat'),
  }
}

export function DualModeLessonView(props: DualModeLessonViewProps) {
  const {
    lessonId,
    lessonTitle,
    backUrl,
    courseSlug,
    chapterSlug,
    lessonSlug,
    gradeLevel,
    exercises,
    interactive,
    validFiles = [],
    answersFile = null,
    mediaMap,
    chatLessonId,
    showChat,
    formulaSheet,
    lessonFormulas,
    visibleRenderers,
    initialExerciseIndex,
    linkedExerciseIndex = null,
    initialMode,
    nextLesson,
    nextSameTypeLesson,
    lessonLearningIndex,
    lessonContentBlocks,
  } = props

  const t = useTranslations('courses')
  const hasMedia = validFiles.length > 0
  const hasExercises = exercises.length > 0
  const visibleTabs = useMemo(
    () => getVisibleTabs(visibleRenderers, hasMedia, hasExercises),
    [visibleRenderers, hasMedia, hasExercises],
  )
  const [mode, select] = useLessonViewMode(lessonId, visibleRenderers)

  useEffect(() => {
    if (initialMode && visibleTabs[initialMode]) {
      select(initialMode)
    }
  }, [initialMode, select, visibleTabs])

  // Resolve the active tab, falling back when the stored mode is no longer allowed.
  const effectiveMode = (() => {
    if (!visibleTabs[mode]) {
      // Stored mode points to a tab the admin just disabled — pick the first available.
      if (visibleTabs.chat) return 'chat'
      if (visibleTabs.media) return 'media'
      if (visibleTabs.pdf) return 'pdf'
      if (visibleTabs.interactive) return 'interactive'
      return 'test'
    }
    return mode
  })()

  // Boss's spec (see `תצוגה.HTML` concept): drop the two-row exercise chrome
  // (title + logo row and the tab bar) in favor of a floating menu button
  // that surfaces the lesson name, view-mode switcher, and back navigation.
  // Rendered once at DualModeLessonView top level so the pill floats over
  // whichever view is active — no more `headerSlot` prop drilling.
  const menuTabs: LessonMenuTab[] = [
    visibleTabs.media && { mode: 'media' as const, label: t('lessonViewModeMedia') },
    visibleTabs.pdf && { mode: 'pdf' as const, label: t('lessonViewModePdf') },
    visibleTabs.interactive && {
      mode: 'interactive' as const,
      label: t('lessonViewModeInteractive'),
    },
    visibleTabs.test && { mode: 'test' as const, label: t('lessonViewModeTest') },
    visibleTabs.chat && { mode: 'chat' as const, label: t('lessonViewModeChat') },
  ].filter((tab): tab is LessonMenuTab => tab !== false)

  // The LessonMenu itself is mounted by `ExerciseWorkspace` (so the Ask
  // page — which mounts `ExerciseWorkspace` outside this component — still
  // gets a back-only pill). We just publish the view-mode config here so
  // ExerciseWorkspace's context lookup picks it up regardless of which
  // sub-view (interactive / chat / media / test) is currently rendered.
  const body = (() => {
    if (effectiveMode === 'media') {
      return (
        <MediaTabContent
          lessonTitle={lessonTitle}
          backUrl={backUrl}
          lessonId={lessonId}
          validFiles={validFiles}
          answersFile={answersFile}
          courseSlug={courseSlug}
          chatLessonId={chatLessonId}
          formulaSheet={formulaSheet}
          formulas={lessonFormulas}
        />
      )
    }
    if (effectiveMode === 'pdf') {
      return (
        <BlocksDocumentLessonView
          lessonTitle={lessonTitle}
          backUrl={backUrl}
          lessonId={lessonId}
          exercises={exercises}
          mediaMap={mediaMap}
          lessonLearningIndex={lessonLearningIndex}
          lessonContentBlocks={lessonContentBlocks}
          showChat={showChat}
          chatLessonId={chatLessonId}
          formulaSheet={formulaSheet}
          formulas={lessonFormulas}
        />
      )
    }
    if (effectiveMode === 'chat') {
      return (
        <ChatLessonView
          lessonTitle={lessonTitle}
          backUrl={backUrl}
          lessonId={lessonId}
          exercises={exercises}
          mediaMap={mediaMap}
          formulaSheet={formulaSheet}
          lessonLearningIndex={lessonLearningIndex}
          nextSameTypeLesson={nextSameTypeLesson}
          lessonContentBlocks={lessonContentBlocks}
          linkedExerciseIndex={linkedExerciseIndex}
        />
      )
    }
    if (interactive.kind === 'blocks') {
      return (
        <ExercisesPager
          exercises={exercises}
          blocks={interactive.blocks}
          contentPageBodies={interactive.contentPageBodies}
          lessonTitle={lessonTitle}
          backUrl={backUrl}
          courseSlug={courseSlug}
          chapterSlug={chapterSlug}
          lessonSlug={lessonSlug}
          lessonId={lessonId}
          gradeLevel={gradeLevel}
          mediaMap={mediaMap}
          showChat={showChat}
          formulaSheet={formulaSheet}
          hideLatexBlocks
          initialExerciseIndex={initialExerciseIndex}
          nextLesson={nextLesson}
          lessonLearningIndex={lessonLearningIndex}
        />
      )
    }
    if (effectiveMode === 'test') {
      return (
        <TestViewRenderer
          lessonTitle={lessonTitle}
          backUrl={backUrl}
          courseSlug={courseSlug}
          chapterSlug={chapterSlug}
          lessonSlug={lessonSlug}
          lessonId={lessonId}
          exercises={exercises}
          mediaMap={mediaMap}
          showChat={showChat}
          formulaSheet={formulaSheet}
          hideLatexBlocks
          nextLesson={nextLesson}
        />
      )
    }
    return (
      <ExercisesPager
        exercises={interactive.exercises}
        lessonTitle={lessonTitle}
        backUrl={backUrl}
        courseSlug={courseSlug}
        chapterSlug={chapterSlug}
        lessonSlug={lessonSlug}
        lessonId={lessonId}
        gradeLevel={gradeLevel}
        mediaMap={mediaMap}
        showChat={showChat}
        formulaSheet={formulaSheet}
        hideLatexBlocks
        initialExerciseIndex={initialExerciseIndex}
        nextLesson={nextLesson}
        lessonLearningIndex={lessonLearningIndex}
      />
    )
  })()

  return (
    <LessonMenuProvider value={{ tabs: menuTabs, activeMode: effectiveMode, onSelectMode: select }}>
      {body}
    </LessonMenuProvider>
  )
}
