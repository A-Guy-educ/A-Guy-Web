/**
 * @fileType component
 * @domain lessons
 * @pattern chat-view
 * @ai-summary Chat-view tab for a lesson. Renders the lesson's existing
 *             exercises one at a time as chat bubbles, with the shared
 *             ExerciseRenderer handling all answer UI + correctness checks.
 *             A freeform chat input at the bottom talks to the same
 *             /api/agent/chat endpoint the Interactive tab uses, so students
 *             can ask questions with the current exercise's context already
 *             injected server-side.
 *
 *             No authored scripts, no per-lesson content collection — this
 *             is a visual reskin of the Interactive flow.
 */

'use client'

import type { Exercise, FormulaSheet, Media } from '@/infra/types/content'
import type { ContentBlock } from '@/infra/types/exercise'
import type { ReactNode } from 'react'
import { useMemo } from 'react'
import { ExerciseWorkspace } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/exercises/[exerciseSlug]/_components/ExerciseWorkspace'
import {
  LessonMenuProvider,
  useLessonMenuConfig,
  type LessonMenuConfig,
} from '@/ui/web/lesson-menu'
import { useGuestTrial } from '@/ui/web/guest-trial/GuestTrialContext'
import { useTranslations } from '@/ui/web/providers/I18n'
import { CHAT_LESSON_RESET_EVENT, ChatLessonRunnerView } from './ChatLessonRunnerView'
import { useBrowserTTS } from './useBrowserTTS'

interface ChatLessonViewProps {
  lessonTitle: string
  backUrl: string
  lessonId: string
  exercises: Exercise[]
  mediaMap?: Record<string, Media>
  formulaSheet?: FormulaSheet | null
  headerSlot?: ReactNode
  /**
   * 1-based position in the user's opened learning lessons. Forwarded to the
   * walker so free-tier students past their 3rd opened lesson see at most 3
   * exercises before the
   * tier-lock terminator bubble. `null` disables the gate (same contract as
   * ExercisesPager — practice/exam lessons bypass the gate entirely).
   */
  lessonLearningIndex?: number | null
  /**
   * Next lesson of the same type (learning/practice/exam) for the summary
   * card's "next lesson" button. Null when this is the last lesson of its
   * type in the course.
   */
  nextSameTypeLesson?: {
    slug: string | null
    title: string | null
    chapterSlug: string | null
  } | null
  /** The lesson's own content blocks (`lesson.content`), shown above the welcome message. */
  lessonContentBlocks?: ContentBlock[]
  /** Exercise index from a `?block=N` link; the chat opens straight on it. */
  linkedExerciseIndex?: number | null
}

export function ChatLessonView({
  lessonTitle,
  backUrl,
  lessonId,
  exercises,
  mediaMap,
  formulaSheet,
  headerSlot,
  lessonLearningIndex = null,
  nextSameTypeLesson = null,
  lessonContentBlocks,
  linkedExerciseIndex = null,
}: ChatLessonViewProps) {
  const t = useTranslations('courses')
  // TTS lives here so its mute state can be piped to the workspace's
  // LessonMenu via a nested LessonMenuProvider, while the runner below
  // uses the same instance for narration + cleanup on reset. Off for a
  // guest trial: the voice endpoint needs sign-in.
  const guestTrial = useGuestTrial()
  const tts = useBrowserTTS(!guestTrial)
  const outerMenuConfig = useLessonMenuConfig()

  const menuConfig: LessonMenuConfig | null = useMemo(() => {
    if (!outerMenuConfig) return null
    return {
      ...outerMenuConfig,
      mute: tts.supported
        ? {
            muted: tts.muted,
            onToggle: tts.toggleMuted,
            muteLabel: t('chatViewMute'),
            unmuteLabel: t('chatViewUnmute'),
          }
        : undefined,
      // Chat view publishes a restart action into the menu. The back arrow
      // lives in the shared LessonMenu floating pill next to the hamburger,
      // so chat view doesn't own its own back control anymore. Reset is
      // dispatched as a window event so the actual logic can stay inside
      // ActiveChat where the hooks (clearProgress, walker state) are wired.
      restart: {
        onReset: () => window.dispatchEvent(new Event(CHAT_LESSON_RESET_EVENT)),
        label: t('chatViewReset'),
      },
    }
  }, [outerMenuConfig, tts.supported, tts.muted, tts.toggleMuted, t])

  const workspace = (
    <ExerciseWorkspace
      exerciseTitle={lessonTitle}
      backUrl={backUrl}
      formulaSheet={formulaSheet}
      // No `chatContent` here — ChatLessonRunnerView is embedded in
      // `primaryContent` and mounts its OWN <Notebook> once the student
      // clicks Start (see ChatLessonRunnerView.tsx). Do NOT opt the
      // workspace-level Notebook back in here or you'll double up FABs
      // in ActiveChat.
      primaryContent={
        <div className="flex h-full flex-col relative">
          {headerSlot}
          <ChatLessonRunnerView
            lessonId={lessonId}
            lessonTitle={lessonTitle}
            exercises={exercises}
            mediaMap={mediaMap}
            tts={tts}
            lessonLearningIndex={lessonLearningIndex}
            nextSameTypeLesson={nextSameTypeLesson}
            lessonContentBlocks={lessonContentBlocks}
            linkedExerciseIndex={linkedExerciseIndex}
          />
        </div>
      }
    />
  )

  return menuConfig ? (
    <LessonMenuProvider value={menuConfig}>{workspace}</LessonMenuProvider>
  ) : (
    workspace
  )
}
