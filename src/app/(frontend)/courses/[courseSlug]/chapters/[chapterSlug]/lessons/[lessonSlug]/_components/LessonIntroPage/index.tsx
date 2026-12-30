'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Globe } from 'lucide-react'
import { usePathname, useSearchParams } from 'next/navigation'

import { ExerciseWorkspace } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/exercises/[exerciseSlug]/_components/ExerciseWorkspace'
import type { Lesson, LessonPrerequisite, Media } from '@/infra/types/content'
import type { ResolvedLessonBlock } from '@/server/repos/queries/lesson-blocks'
import type { GuestLessonFiles } from '@/server/services/lesson-pdf-preview'
import { getExerciseBlocks } from '@/lib/exercises/getExerciseBlocks'
import { getLessonContentBlocks } from '@/lib/lessons/getLessonContentBlocks'
import { getEffectiveLessonType } from '@/server/constants/lesson-types'
import { useCurrentUser } from '@/client/hooks/useCurrentUser'
import { ChatInterface } from '@/ui/web/chat'
import { BackToCourses } from '@/app/(frontend)/courses/_components/BackToCourses'
import { Card, CardContent } from '@/ui/web/components/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/ui/web/components/dialog'
import { readPendingEmailCode } from '@/client/state/localStorage/pendingEmailCode'
import { trackOnboardingStep } from '@/client/utils/guest-session-beacon'
import type { OnboardingTrigger } from '@/infra/analytics/guest-session-event-contract'
import type { GuestTestGroups } from '@/infra/analytics/guest-group-properties'
import { SignInOptions } from '@/ui/web/auth/SignInOptions'
import { type GuestTrial, GuestTrialProvider } from '@/ui/web/guest-trial/GuestTrialContext'
import { useEmailLoginEnabled } from '@/ui/web/providers/EmailLoginProvider'
import { useTranslations } from '@/ui/web/providers/I18n'
import type { LessonLandingContent } from '@/lib/lessons/buildLessonLanding'
import type { ChapterLessonLink } from '@/lib/lessons/chapterLessonLinks'
import { GUEST_FREE_EXERCISE_COUNT } from '@/lib/tiers'

import { ContentPagesPreamble } from '../ContentPagesPreamble'
import { DualModeLessonView } from '../DualModeLessonView'
import type { LessonMode } from '../DualModeLessonView/useLessonViewMode'
import { EmptyLessonPlaceholder } from '../EmptyLessonPlaceholder'
import { LessonPdfPreview } from '../LessonPdfPreview'
import {
  LessonLandingChapterLessons,
  LessonLandingExplanation,
  LessonLandingFormulas,
  LessonLandingHero,
  LessonLandingHeroCompact,
  LessonLandingPractice,
  LessonLandingRelated,
  LessonLandingWorkedExample,
} from '../LessonLanding'
import { useGuestLessonTracking } from './useGuestLessonTracking'
import { useLessonIntroPage } from './useLessonIntroPage'
import { ShareButton } from '@/ui/web/shared/ShareButton'

/**
 * Added to the lesson URL that sign-in (Google or email) returns to, so the
 * student lands in the lesson they pressed Start on rather than its intro.
 */
export const START_AFTER_SIGN_IN_PARAM = 'start'

interface LessonProgressSummary {
  completed: number
  total: number
  percent: number
  status?: string
}

interface LessonIntroPageProps {
  lesson: Lesson
  /** Parent course title — rendered as the first breadcrumb segment above the lesson title. */
  courseTitle?: string
  /** Parent chapter title — rendered as the second breadcrumb segment above the lesson title. */
  chapterTitle?: string
  blocks: ResolvedLessonBlock[]
  /** Pre-rendered content page bodies, keyed by content page ID (built server-side) */
  contentPageBodies?: Record<string, React.ReactNode>
  backUrl: string
  showChat: boolean
  formulaSheet?: import('@/infra/types/content').FormulaSheet | null
  /** Exercises for this lesson (used to determine if lesson has exercises) */
  exercises?: import('@/infra/types/content').Exercise[]
  /** Media files (PDFs) for this lesson — signed-in renders only, see `guestFiles`. */
  mediaFiles?: Media[]
  /** Markdown answer key for the media files (`lesson.answersFile`), resolved server-side. */
  answersFile?: Media | null
  /**
   * Set when the server rendered for a guest, in place of `mediaFiles` /
   * `answersFile`: guests never get the lesson's file URLs, only the PDF count
   * and, in the PDF-preview test's `page1` group, page 1.
   */
  guestFiles?: GuestLessonFiles | null
  /**
   * Set when the server rendered for a guest: their split-test groups, sent to
   * Mixpanel so session recordings can be filtered by group.
   */
  guestGroups?: GuestTestGroups | null
  mediaMap?: Record<string, Media>
  courseSlug?: string
  chapterSlug?: string
  lessonSlug?: string
  lessonId?: string
  gradeLevel?: string
  progress?: LessonProgressSummary
  nextLesson?: Pick<Lesson, 'title' | 'slug'> | null
  /**
   * Next lesson of the SAME type (learning / practice / exam). Used by the
   * chatview end-of-lesson summary card so the student can jump to the next
   * learning lesson after finishing a learning lesson, instead of landing on
   * whatever practice/exam row sits between the two.
   */
  nextSameTypeLesson?: {
    slug: string | null
    title: string | null
    chapterSlug: string | null
  } | null
  /** Populated prerequisite lessons with URL info */
  prerequisites?: LessonPrerequisite[]
  isLocaleFallback?: boolean
  /**
   * 1-based position of this lesson in the order the user first opened
   * learning lessons. `null` when the lesson isn't type=learning (practice/exam
   * are gated on the lesson row and the page server-side). Used by the free-tier
   * per-exercise lock in ExercisesPager.
   */
  lessonLearningIndex?: number | null
  /** Worked example, practice questions and hero sketch pulled from the exercises. */
  landing?: LessonLandingContent
  /** Other lessons of the chapter, linked at the end of the landing. Same in every split-test group. */
  chapterLessons?: ChapterLessonLink[]
  /**
   * Guest in the try-first-exercise test's `try` group on an eligible lesson
   * (decided server-side): Start opens exercise 1 instead of the sign-in popup.
   */
  guestTrial?: boolean
  /**
   * Guest in the start-button test's `signin` group (decided server-side):
   * Start reads "Start · quick sign-in with email" and opens the popup. With
   * email sign-in off, Start is the Google sign-in itself instead.
   */
  startWithGoogle?: boolean
}

const EMPTY_LANDING: LessonLandingContent = { visual: null, workedExample: null, practice: [] }

function splitKeywords(value?: string | null): string[] {
  return (value ?? '')
    .split(',')
    .map((keyword) => keyword.trim())
    .filter(Boolean)
}

function plainText(value?: string | null) {
  return (
    value
      ?.replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() ?? ''
  )
}

// Convert sentence boundaries (`.`, `!`, `?` followed by whitespace) into
// markdown paragraph breaks so the lesson description renders one sentence
// per visual line — matches the sentence-per-line treatment the ContentPage
// renderer already applies inside lesson content.
function splitSentencesAsMarkdownParagraphs(value: string): string {
  if (!value) return ''
  return value.replace(/([.!?])\s+/g, '$1\n\n')
}

// We render the description as markdown + KaTeX so admin-authored `$...$` math
// is rendered instead of leaking out as literal `$x+5=12$`. Admin descriptions
// are stored as HTML, so tags are stripped first — formatting is lost but math
// is preserved and renders correctly.

export function LessonIntroPage({
  lesson,
  courseTitle,
  chapterTitle,
  blocks,
  contentPageBodies,
  backUrl,
  showChat,
  formulaSheet,
  exercises = [],
  mediaFiles = [],
  answersFile = null,
  guestFiles = null,
  guestGroups = null,
  mediaMap = {},
  courseSlug = '',
  chapterSlug = '',
  lessonSlug = '',
  lessonId = '',
  gradeLevel = '',
  progress,
  nextLesson,
  nextSameTypeLesson,
  prerequisites = [],
  isLocaleFallback = false,
  lessonLearningIndex = null,
  landing = EMPTY_LANDING,
  chapterLessons = [],
  guestTrial = false,
  startWithGoogle = false,
}: LessonIntroPageProps) {
  const t = useTranslations('courses')
  const tCommon = useTranslations('common.languageSwitcher')
  const searchParams = useSearchParams()
  const deepLinkedExerciseId = searchParams.get('exerciseId')
  // The pager accepts `?section=N&block=M` (default section=0) and the legacy
  // `?block=N` shape. Today every lesson is a single section so `block` alone
  // drives resolution; the new contract is emitted by /exercises/[slug] and
  // /content/[slug] route stubs.
  const blockParam = searchParams.get('block')
  const parsedBlockIndex =
    blockParam !== null && blockParam !== '' && !Number.isNaN(Number(blockParam))
      ? Number(blockParam)
      : null
  // Same validation useLessonIntroPage applies before opening at the block.
  const linkedExerciseIndex =
    parsedBlockIndex !== null && Number.isFinite(parsedBlockIndex) && parsedBlockIndex >= 0
      ? Math.floor(parsedBlockIndex)
      : null
  const exerciseCount = exercises.length
  const contentPageCount = useMemo(
    () =>
      Array.isArray(blocks) ? blocks.filter((block) => block.type === 'contentPage').length : 0,
    [blocks],
  )
  const lessonContentBlocks = useMemo(() => getLessonContentBlocks(lesson), [lesson])
  const { pageState, handleStart, handleFinishPreamble } = useLessonIntroPage({
    deepLinkedExerciseId,
    hasContentPagesPreamble: contentPageCount > 0,
    initialBlockIndex: parsedBlockIndex,
  })

  // Anonymous visitors are allowed to view the intro (per SEO and share-link
  // flows) but clicking "Start" must prompt them to sign in — the lesson
  // content itself is behind auth. `isLoading` keeps the button neutral during
  // the OAuth flicker window noted in useCurrentUser docs.
  const { user, isLoading: isAuthLoading } = useCurrentUser()
  const isAnonymous = !user && !isAuthLoading
  const pathname = usePathname()
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)
  const pdfCount = guestFiles ? guestFiles.pdfCount : mediaFiles.length
  // PDF-preview test, `page1` group (decided server-side); gone once signed in.
  const pdfPreview = user ? null : (guestFiles?.preview ?? null)
  useGuestLessonTracking({
    lessonId,
    groups: guestGroups,
    hasPdfPreview: Boolean(guestFiles?.preview),
  })
  const description = splitSentencesAsMarkdownParagraphs(plainText(lesson.description))

  // Touch the lesson's progress record on view so `lastAccessedAt` reflects
  // this visit, which is what the course page's hero card ("where I left off"
  // featured lesson) sorts by. We re-POST the current status + percent so
  // the merge in /api/progress doesn't downgrade a completed lesson back to
  // in-progress — this is a timestamp refresh, not a status change.
  const touchedRef = useRef(false)
  const touchStatus: 'completed' | 'in_progress' =
    progress?.status === 'completed' || (progress?.percent ?? 0) >= 100
      ? 'completed'
      : 'in_progress'
  const touchPercent = Math.min(100, Math.max(0, progress?.percent ?? 0))
  useEffect(() => {
    if (touchedRef.current) return
    if (isAnonymous || isAuthLoading) return
    if (!gradeLevel) return
    if (!lessonId) return
    touchedRef.current = true
    fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        recordType: 'lesson',
        recordId: lessonId,
        completionPercentage: touchPercent,
        status: touchStatus,
        gradeLevel,
      }),
    }).catch(() => {
      /* silent — this is a best-effort "last accessed" touch */
    })
  }, [isAnonymous, isAuthLoading, gradeLevel, lessonId, touchPercent, touchStatus])

  const hasExerciseContent = exercises.some((exercise) => {
    if (!exercise || typeof exercise !== 'object') return false
    return getExerciseBlocks(exercise).length > 0
  })

  /** True when blocks contain at least one contentPage block — routes to LessonPager instead of ExercisesPager */
  const hasContentPagesInBlocks = contentPageCount > 0

  const hasMedia = pdfCount > 0
  // Exam lessons swap the scroll (pdf) tab for the test tab so students see
  // the batch-graded test view instead of the read-only worksheet. Learning
  // and practice lessons keep the original scroll + interactive pair.
  const isExamLesson = getEffectiveLessonType(lesson.type) === 'exam'

  // Compute the shape-derived default list first — used when the admin hasn't
  // explicitly set `visibleRenderers` on the lesson doc.
  const computedRenderers: LessonMode[] = []
  if (hasMedia) computedRenderers.push('media')
  if (hasExerciseContent) {
    computedRenderers.push(isExamLesson ? 'test' : 'pdf', 'interactive')
  } else if (hasContentPagesInBlocks) computedRenderers.push('interactive')

  // Admin-set `visibleRenderers` on the lesson doc is the source of truth
  // when present — it's what lets opt-in tabs like 'chat' (no data-presence
  // requirement) surface at all. DualModeLessonView still applies the media
  // data-presence guard internally, so `hasMedia` doesn't need to be
  // reasserted here.
  const VALID_MODES: readonly LessonMode[] = ['media', 'pdf', 'interactive', 'test', 'chat']
  const adminRenderers = (lesson.visibleRenderers ?? []).filter((v): v is LessonMode =>
    (VALID_MODES as readonly string[]).includes(v),
  )
  const visibleRenderers: LessonMode[] =
    adminRenderers.length > 0 ? adminRenderers : computedRenderers

  // Try-first-exercise guests: the attached-files and exam views can't hold
  // exercise 2 back, so they're dropped; with no view left, the lesson keeps
  // the sign-in popup.
  const trialRenderers = visibleRenderers.filter((mode) => mode !== 'media' && mode !== 'test')
  const isGuestTrial = guestTrial && trialRenderers.length > 0
  const trial = useMemo<GuestTrial | null>(
    () =>
      isGuestTrial
        ? {
            lessonId: lesson.id,
            signInReturnTo: `/courses/${courseSlug}/chapters/${chapterSlug}/lessons/${lessonSlug}?block=${GUEST_FREE_EXERCISE_COUNT}`,
          }
        : null,
    [isGuestTrial, lesson.id, courseSlug, chapterSlug, lessonSlug],
  )

  const lessonTrigger: OnboardingTrigger | undefined = lessonId
    ? { type: 'lesson', id: lessonId }
    : undefined
  const emailLoginEnabled = useEmailLoginEnabled()
  // Every sign-in from this page comes back here and goes straight into the lesson.
  const signInReturnTo = `${pathname}?${START_AFTER_SIGN_IN_PARAM}=1`
  const signInStart = startWithGoogle && !user
  const emailSignInStart = signInStart && emailLoginEnabled
  const googleSignInStart =
    signInStart && !emailLoginEnabled ? { returnTo: signInReturnTo, trigger: lessonTrigger } : null

  // Back from the mail app to a reloaded tab with a code on its way: reopen
  // the popup, whose email form resumes on the code step. Both start-button
  // groups reach email through the popup.
  useEffect(() => {
    if (isAnonymous && readPendingEmailCode()) setShowLoginPrompt(true)
  }, [isAnonymous])

  const openSignUpPopup = () => {
    setShowLoginPrompt(true)
    trackOnboardingStep('signupPromptShown', lessonTrigger)
  }

  const requestStart = (index: number) => {
    // Signed in since this guest render (another tab): reload for a render
    // with the lesson's files, which go straight into the lesson.
    if (guestFiles && user) {
      window.location.assign(signInReturnTo)
      return
    }
    if (trial) {
      trackOnboardingStep('started', { type: 'lesson', id: trial.lessonId })
      handleStart(index)
      return
    }
    if (isAnonymous) {
      openSignUpPopup()
      return
    }
    handleStart(index)
  }

  const completed = progress?.completed ?? 0
  const total = progress?.total ?? exerciseCount
  const percent = progress?.percent ?? 0
  const hasProgress = percent > 0 || completed > 0
  const isComplete = percent >= 100
  const resumeExerciseIndex = total > 0 ? Math.min(completed, total - 1) : 0
  const primaryExerciseIndex = isComplete ? 0 : hasProgress ? resumeExerciseIndex : 0
  const primaryLabel = isComplete
    ? t('lessonLobbyReview')
    : hasProgress
      ? t('lessonLobbyContinue')
      : t('lessonIntroStart')

  // Back from sign-in: press Start for the student, once, and drop the param
  // so a reload shows the lesson as usual.
  const startAfterSignIn = searchParams.get(START_AFTER_SIGN_IN_PARAM) === '1'
  const startedAfterSignInRef = useRef(false)
  useEffect(() => {
    if (!startAfterSignIn || !user || startedAfterSignInRef.current) return
    startedAfterSignInRef.current = true
    window.history.replaceState(window.history.state, '', pathname)
    handleStart(primaryExerciseIndex)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the signed-in student arrives
  }, [startAfterSignIn, user])

  const workspaceChatContent =
    showChat && !trial ? (
      <ChatInterface
        lessonId={lesson.id}
        translationNamespace="courses"
        showMathTools={true}
        formulaSheet={formulaSheet}
      />
    ) : null

  if (pageState.type === 'workspace') {
    return (
      <ExerciseWorkspace
        exerciseTitle={lesson.title}
        backUrl={backUrl}
        primaryContent={<EmptyLessonPlaceholder lessonTitle={lesson.title} />}
        chatContent={workspaceChatContent}
        menuVariant="lesson"
      />
    )
  }

  if (pageState.type === 'preamble') {
    return (
      <ContentPagesPreamble
        lessonTitle={lesson.title}
        blocks={blocks}
        contentPageBodies={contentPageBodies}
        onFinish={() => handleFinishPreamble(pageState.initialExerciseIndex)}
      />
    )
  }

  if (pageState.type === 'content') {
    if (visibleRenderers.length === 0) {
      return (
        <ExerciseWorkspace
          exerciseTitle={lesson.title}
          backUrl={backUrl}
          primaryContent={<EmptyLessonPlaceholder lessonTitle={lesson.title} />}
          chatContent={workspaceChatContent}
          menuVariant="lesson"
        />
      )
    }

    return (
      <GuestTrialProvider trial={trial}>
        <DualModeLessonView
          lessonId={lessonId}
          lessonTitle={lesson.title}
          backUrl={backUrl}
          courseSlug={courseSlug}
          chapterSlug={chapterSlug}
          lessonSlug={lessonSlug}
          gradeLevel={gradeLevel}
          exercises={exercises}
          interactive={{ kind: 'exercises', exercises }}
          validFiles={mediaFiles}
          answersFile={answersFile}
          mediaMap={mediaMap}
          chatLessonId={lesson.id}
          showChat={showChat && !trial}
          formulaSheet={formulaSheet}
          lessonFormulas={lesson.formulas}
          visibleRenderers={trial ? trialRenderers : visibleRenderers}
          initialExerciseIndex={pageState.initialExerciseIndex}
          linkedExerciseIndex={linkedExerciseIndex}
          initialMode={
            isExamLesson && hasExerciseContent
              ? 'test'
              : hasExerciseContent || hasContentPagesInBlocks
                ? 'interactive'
                : undefined
          }
          nextLesson={nextLesson}
          nextSameTypeLesson={nextSameTypeLesson}
          lessonLearningIndex={lessonLearningIndex}
          lessonContentBlocks={lessonContentBlocks}
        />
      </GuestTrialProvider>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto flex w-full max-w-6xl flex-col px-4 py-5 sm:px-6 md:min-h-screen md:py-section-lg">
        <div className="flex w-full items-center justify-between">
          <ShareButton title={lesson.title} ariaLabel={t('shareLesson')} />
          <BackToCourses href={backUrl} />
        </div>

        {/* Locale fallback notice */}
        {isLocaleFallback && (
          <div className="mb-6">
            <Card className="bg-warning/10 border-warning/30 animate-fade-in">
              <CardContent className="p-card-padding flex flex-row items-start gap-content-gap-sm">
                <div className="w-10 h-10 rounded-xl bg-warning/20 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5 text-warning" />
                </div>
                <p className="text-body-sm text-warning">{tCommon('fallbackNotice')}</p>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="space-y-section-xs">
          {pdfPreview ? (
            <>
              <LessonLandingHeroCompact
                title={lesson.title}
                primaryLabel={primaryLabel}
                onStart={() => requestStart(primaryExerciseIndex)}
                emailSignInStart={emailSignInStart}
                googleSignInStart={googleSignInStart}
              />
              <LessonPdfPreview
                preview={pdfPreview}
                returnTo={signInReturnTo}
                lessonId={lessonId}
              />
            </>
          ) : (
            <LessonLandingHero
              breadcrumb={[gradeLevel, courseTitle, chapterTitle, lesson.topic].filter(
                (part): part is string => Boolean(part),
              )}
              title={lesson.title}
              description={description}
              intro={lesson.intro}
              objective={lesson.lessonObjective}
              estimatedMinutes={lesson.estimatedMinutes}
              exerciseCount={exerciseCount}
              visual={landing.visual}
              primaryLabel={primaryLabel}
              progressPercent={percent}
              showRestart={hasProgress}
              onStart={() => requestStart(primaryExerciseIndex)}
              onRestart={() => requestStart(0)}
              emailSignInStart={emailSignInStart}
              googleSignInStart={googleSignInStart}
            />
          )}
          <LessonLandingExplanation
            explanation={lesson.publicExplanation}
            commonMistakes={lesson.commonMistakes}
          />
          <LessonLandingFormulas formulas={lesson.formulas} />
          <LessonLandingWorkedExample
            example={landing.workedExample}
            fallbackText={lesson.examples}
          />
          <LessonLandingPractice questions={landing.practice} />
          <LessonLandingRelated
            keywords={splitKeywords(lesson.meta?.keywords)}
            prerequisites={prerequisites}
            nextLessonTitle={nextLesson?.title}
          />
          <LessonLandingChapterLessons lessons={chapterLessons} />
        </div>
      </main>

      <Dialog open={showLoginPrompt} onOpenChange={setShowLoginPrompt}>
        <DialogContent allowDismiss={true} className="sm:max-w-md">
          <DialogHeader className="text-center sm:text-center">
            <DialogTitle className="text-heading-xl">{t('startLoginPromptTitle')}</DialogTitle>
            <DialogDescription className="mt-2">
              {t('startLoginPromptDescription')}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex justify-center">
            <SignInOptions returnTo={signInReturnTo} onboardingTrigger={lessonTrigger} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
