import '@/infra/config/server-init'

import { headers } from 'next/headers'
import { notFound, permanentRedirect, redirect } from 'next/navigation'

import { getSystemLocale } from '@/i18n/server-locale'
import { PDF_PREVIEW_HEADER, resolvePdfPreviewGroup } from '@/infra/analytics/pdf-preview-split'
import {
  START_BUTTON_HEADER,
  resolveStartButtonGroup,
  startsWithGoogleSignIn,
} from '@/infra/analytics/start-button-split'
import {
  TRY_FIRST_EXERCISE_HEADER,
  resolveTryFirstExerciseGroup,
} from '@/infra/analytics/try-first-exercise'
import { resolveAccessType } from '@/infra/auth/access-types'
import { SystemParams } from '@/infra/config/system-params'
import { queryCourseBySlugWithFallback } from '@/server/repos/queries/courses'
import { queryExercisesByLesson } from '@/server/repos/queries/exercises'
import { resolveFormulaSheet } from '@/server/repos/queries/formula-sheets'
import { queryLessonBySlug, queryLessonsByCourse } from '@/server/repos/queries/lessons'
import { getEffectiveLessonType } from '@/server/constants/lesson-types'
import { queryMediaByIds } from '@/server/repos/queries/media'
import { relationId } from '@/server/repos/mongo'
import { getAuthenticatedUserServer } from '@/server/utils/access-gate-server'
import { checkPaidAccess } from '@/server/utils/check-paid-access'
import { resolveLessonTierAccess } from '@/server/services/tier-lesson-access'
import { resolveLessonClientFiles } from '@/server/services/lesson-client-files'
import { lessonSlugFallback } from '@/server/services/lesson-slug-fallback'
import { recordFunnelEvent } from '@/server/services/funnel-events'
import { getHiddenLessonIdsForStudent } from '@/server/services/classroom/class-lesson-visibility'
import { buildLessonLanding } from '@/lib/lessons/buildLessonLanding'
import { chapterLessonLinks } from '@/lib/lessons/chapterLessonLinks'
import { movedLessonRedirectPath, type PageSearchParams } from '@/lib/lessons/canonicalLessonPath'
import { orderExercisesByPlaylist } from '@/lib/lessons/orderExercisesByPlaylist'
import { subscriptionsHref } from '@/lib/tiers/subscribe-return'
import { GUEST_FREE_EXERCISE_COUNT } from '@/lib/tiers'
import type {
  Chapter,
  ContentPage,
  Course,
  Exercise,
  Lesson,
  LessonPrerequisite,
  Media,
} from '@/infra/types/content'
import { isValidContentLocale } from '@/infra/types/content'
import { AccessGateProvider } from '@/ui/web/auth/AccessGateProvider'
import { extractAllMediaIds } from '@/ui/web/exerciserenderer/utils/extractMediaIds'

import { ContentPageBodyRenderer } from './_components/ContentPageBodyRenderer'
import { lessonMetaDescription } from '@/infra/seo/contentDescriptions'
import { lessonPageTitle } from '@/infra/seo/lessonPageTitle'
import { lessonStructuredData } from '@/infra/seo/lessonStructuredData'
import { JsonLd } from '@/ui/web/seo/JsonLd'
import { findUserProgress } from '@/server/web-api/progress'
import { LearningStateSeeder } from '@/client/state/learningState/LearningStateSeeder'
import { lessonLearningStateRefs } from '@/infra/learning-state/refs'
import { findLearningStates } from '@/server/services/learning-state'
import { LessonAnalytics } from './_components/LessonAnalytics'
import { LessonIntroPage } from './_components/LessonIntroPage'
import { HiddenLessonNotice } from './_components/HiddenLessonNotice'
import { queryLessonBlocks } from '@/server/repos/queries/lesson-blocks'
import { mergeOpenGraph } from '@/infra/utils/mergeOpenGraph'

// Must render fresh per request: the entitlement check (via checkPaidAccess)
// reads `enrollments` from Mongo, and after a new PayPal-funded enrollment the
// buyer is one click away from this page. A cached version from before the
// enrollment was created would show "needs payment" until the cache evicted.
export const dynamic = 'force-dynamic'

interface LessonPageProps {
  params: Promise<{
    courseSlug: string
    chapterSlug: string
    lessonSlug: string
  }>
  searchParams: Promise<PageSearchParams>
}

function getContentPageBodyBlocks(body: unknown): unknown[] | null {
  if (Array.isArray(body)) return body
  if (body && typeof body === 'object' && 'blocks' in body) {
    const inner = (body as { blocks?: unknown }).blocks
    return Array.isArray(inner) ? inner : null
  }
  return null
}

function hasBlocks(exercise: unknown): boolean {
  if (!exercise || typeof exercise !== 'object') return false

  const ex = exercise as { content?: unknown }
  if (Array.isArray(ex.content)) {
    return ex.content.length > 0
  }

  if (
    ex.content &&
    typeof ex.content === 'object' &&
    'blocks' in ex.content &&
    Array.isArray((ex.content as { blocks?: unknown }).blocks)
  ) {
    return (ex.content as { blocks: unknown[] }).blocks.length > 0
  }

  return false
}

/**
 * Whether a guest in the try-first-exercise test's `try` group starts this
 * lesson on exercise 1 instead of the sign-in popup. Needs an exercise past
 * the free one for the sign-in card to stand in for; exams (graded all at
 * once in the test view) and paid lessons keep the popup in both groups.
 */
function isGuestTrialLesson(lesson: Lesson, accessType: string, exercises: Exercise[]): boolean {
  return (
    accessType !== 'paid' &&
    getEffectiveLessonType(lesson.type) !== 'exam' &&
    exercises.length > GUEST_FREE_EXERCISE_COUNT &&
    exercises.some(hasBlocks)
  )
}

function getLessonChapter(lesson: Awaited<ReturnType<typeof queryLessonBySlug>>): Chapter | null {
  return lesson && typeof lesson.chapter === 'object' ? lesson.chapter : null
}

function getChapterCourse(chapter: Chapter | null): Course | null {
  return chapter && typeof chapter.course === 'object' ? chapter.course : null
}

function normalizeContentFiles(files: Array<string | Media> | null | undefined): Media[] {
  return (files ?? [])
    .filter((file): file is Media => typeof file === 'object' && Boolean(file))
    .filter((file) => Boolean(file.url || file.filename))
}

async function getMediaFiles(contentFiles: Array<string | Media> | null | undefined) {
  const inlineFiles = normalizeContentFiles(contentFiles)
  const ids = (contentFiles ?? [])
    .map((file) => relationId(file))
    .filter((id): id is string => Boolean(id))
  const mediaById = await queryMediaByIds(ids)
  const fetchedFiles = ids.map((id) => mediaById[id]).filter((file): file is Media => Boolean(file))

  return [...inlineFiles, ...fetchedFiles].filter(
    (file, index, files) => files.findIndex((item) => item.id === file.id) === index,
  )
}

async function getAnswersFile(answersFile: string | Media | null | undefined) {
  const id = relationId(answersFile)
  if (!id) return null
  const mediaById = await queryMediaByIds([id])
  return mediaById[id] ?? null
}

async function getLessonProgress({
  lessonId,
  exercises,
  gradeLevel,
}: {
  lessonId: string
  exercises: Exercise[]
  gradeLevel: string
}) {
  const total = exercises.length
  const fallback = { completed: 0, total, percent: 0, status: 'not_started' }
  const { user } = await getAuthenticatedUserServer()

  if (!user?.id) return fallback

  const progress = await findUserProgress(user.id, gradeLevel || 'default')
  const records = progress?.progressRecords ?? []
  const completedExerciseIds = new Set(
    records
      .filter((record) => record.recordType === 'exercise' && record.status === 'completed')
      .map((record) => record.recordId),
  )
  const completed = exercises.filter(
    (exercise): exercise is Exercise =>
      Boolean(exercise?.id) && completedExerciseIds.has(exercise.id),
  ).length
  const lessonRecord = records.find(
    (record) => record.recordType === 'lesson' && record.recordId === lessonId,
  )
  const percent =
    total > 0
      ? Math.round((completed / total) * 100)
      : Math.round(lessonRecord?.completionPercentage ?? 0)

  return {
    completed,
    total,
    percent,
    status: lessonRecord?.status ?? fallback.status,
  }
}

async function getLessonData({
  courseSlug,
  chapterSlug,
  lessonSlug,
  searchParams,
}: {
  courseSlug: string
  chapterSlug: string
  lessonSlug: string
  searchParams: PageSearchParams
}) {
  const locale = await getSystemLocale()
  const contentLocale = isValidContentLocale(locale) ? locale : undefined
  const [{ course, isLocaleFallback }, lesson] = await Promise.all([
    queryCourseBySlugWithFallback({ slug: courseSlug, locale: contentLocale }),
    queryLessonBySlug({ slug: lessonSlug }),
  ])

  // Old links to a lesson that moved to another chapter or course in Admin.
  // Runs before the hidden-lesson and paywall checks, which then see the canonical URL.
  const movedTo = movedLessonRedirectPath({ lesson, courseSlug, chapterSlug, searchParams })
  if (movedTo) permanentRedirect(movedTo)

  if (!lesson) {
    // No visible lesson has this slug: send it to its replacement, else the course page, else 404.
    const fallback = await lessonSlugFallback({
      courseSlug,
      lessonSlug,
      locale: contentLocale,
      searchParams,
    })
    if (fallback?.permanent) permanentRedirect(fallback.path)
    if (fallback) redirect(fallback.path)
    return null
  }

  const chapter = getLessonChapter(lesson)
  const chapterCourse = getChapterCourse(chapter)

  if (
    !course ||
    !lesson ||
    !chapter ||
    !chapterCourse ||
    chapter.slug !== chapterSlug ||
    chapterCourse.id !== course.id
  ) {
    return null
  }

  const blocks = await queryLessonBlocks({ lessonId: lesson.id })

  return { contentLocale, course, chapter, lesson, blocks, isLocaleFallback }
}

export default async function LessonPage({ params, searchParams }: LessonPageProps) {
  const { courseSlug, chapterSlug, lessonSlug } = await params
  const lessonData = await getLessonData({
    courseSlug,
    chapterSlug,
    lessonSlug,
    searchParams: await searchParams,
  })

  if (!lessonData) {
    notFound()
  }

  const { contentLocale, course, chapter, lesson, blocks, isLocaleFallback } = lessonData

  // Checked before any paywall: a lesson the class teacher hid isn't for sale either.
  // The content/ and exercises/ sub-routes redirect here, so this covers them too.
  const { user: viewer } = await getAuthenticatedUserServer()
  const hiddenLessonIds = await getHiddenLessonIdsForStudent(viewer, course.id)
  if (hiddenLessonIds.has(lesson.id)) {
    return <HiddenLessonNotice courseSlug={courseSlug} />
  }

  const accessType = resolveAccessType(lesson.accessType, course.accessType)
  const [gatedDelayMs, gatedWarningMs] = await Promise.all([
    SystemParams.getGatedDelayMs(),
    SystemParams.getGatedWarningMs(),
  ])

  if (accessType === 'paid') {
    const { requiresEntitlement, isAuthenticated } = await checkPaidAccess(course.id)

    if (requiresEntitlement) {
      return (
        <AccessGateProvider
          accessType={accessType}
          courseSlug={courseSlug}
          gatedDelayMs={gatedDelayMs}
          gatedWarningMs={gatedWarningMs}
          requiresEntitlement={true}
          isAuthenticated={isAuthenticated}
          onboardingTrigger={{ type: 'lesson', id: lesson.id }}
        >
          <div className="min-h-screen" />
        </AccessGateProvider>
      )
    }
  }

  // Free-tier counter (TIERS.md): practice/exam past the user's 3 opened
  // lessons of that type go to the plan store. No-op when the kill switch is off.
  const tierAccess = await resolveLessonTierAccess({
    user: viewer,
    lessonId: lesson.id,
    lessonType: lesson.type,
    gradeLevel: course.courseLabel,
  })
  if (tierAccess.isLocked) {
    const lessonPath = `/courses/${courseSlug}/chapters/${chapterSlug}/lessons/${lessonSlug}`
    if (viewer?.id) {
      await recordFunnelEvent({
        type: 'paywall_shown',
        userId: String(viewer.id),
        gate: 'lesson',
        path: lessonPath,
      })
    }
    redirect(subscriptionsHref(lessonPath))
  }

  const [exercises, mediaFiles, answersFile, formulaSheetResult] = await Promise.all([
    queryExercisesByLesson({ lessonId: lesson.id }).then((exercises) =>
      orderExercisesByPlaylist(
        (exercises ?? []).filter(
          (ex): ex is Exercise =>
            Boolean(ex) && typeof ex === 'object' && Boolean(ex.id) && Boolean(ex.slug),
        ),
        blocks,
      ),
    ),
    getMediaFiles(lesson.contentFiles),
    getAnswersFile(lesson.answersFile),
    resolveFormulaSheet({
      lessonId: lesson.id,
      courseId: course.id,
      locale: contentLocale ?? 'he',
    }),
  ])

  const contentPagesInBlocks = blocks
    .filter((block) => block.type === 'contentPage')
    .map((block) => block.data as ContentPage)

  const mediaMap = await queryMediaByIds(
    extractAllMediaIds([
      { content: lesson.content ?? null },
      ...exercises.map((exercise) => ({ content: exercise.content ?? null })),
      ...contentPagesInBlocks.map((page) => ({ content: page.body ?? null })),
    ]),
  )

  const contentPageBodies: Record<string, React.ReactNode> = {}
  for (const page of contentPagesInBlocks) {
    const bodyBlocks = getContentPageBodyBlocks(page.body)
    if (!bodyBlocks || bodyBlocks.length === 0) continue
    contentPageBodies[page.id] = <ContentPageBodyRenderer blocks={bodyBlocks as never} />
  }
  const [courseLessons, progress] = await Promise.all([
    queryLessonsByCourse({ courseId: course.id }),
    getLessonProgress({
      lessonId: lesson.id,
      exercises,
      gradeLevel: course.courseLabel || '',
    }),
  ])
  const lessonIndex = courseLessons.findIndex((courseLesson) => courseLesson.id === lesson.id)
  const nextLesson = lessonIndex >= 0 ? courseLessons[lessonIndex + 1] : null
  // Next-lesson-of-same-type for the chatview summary card. The default
  // `nextLesson` above is "any type", used by the exercise-pager fallback;
  // the chatview wants a type-matched target so finishing a learning lesson
  // routes to the next learning lesson, not whatever practice/exam might
  // sit between them in course order. May be in a different chapter — we
  // include the chapter slug so the URL builds correctly across chapter
  // boundaries (the existing exercise-pager link reuses the current
  // chapter slug and is a known limitation outside this PR's scope).
  const currentLessonType = getEffectiveLessonType(lesson.type)
  const nextSameTypeLessonRaw =
    lessonIndex >= 0
      ? courseLessons
          .slice(lessonIndex + 1)
          .find((l) => getEffectiveLessonType(l.type) === currentLessonType)
      : undefined
  const nextSameTypeLesson = nextSameTypeLessonRaw
    ? {
        slug: nextSameTypeLessonRaw.slug ?? null,
        title: nextSameTypeLessonRaw.title ?? null,
        chapterSlug:
          typeof nextSameTypeLessonRaw.chapter === 'object' &&
          nextSameTypeLessonRaw.chapter !== null &&
          'slug' in nextSameTypeLessonRaw.chapter
            ? ((nextSameTypeLessonRaw.chapter.slug as string | null | undefined) ?? null)
            : null,
      }
    : null
  // Position of this lesson in the order the user first opened learning
  // lessons (1-based), so the exercise-level tier gate knows whether it is
  // one of their first 3 (all exercises) or a later one (capped at exercise
  // 3). null for practice/exam, which are gated above.
  const lessonLearningIndex = tierAccess.learningOpenOrdinal
  const backUrl = `/courses/${courseSlug}`
  const chapterPath = `${backUrl}/chapters/${chapterSlug}`
  const formulaSheet = formulaSheetResult?.sheet ?? null
  const showChat = exercises.length > 0 || Boolean(lesson.lessonContextText?.trim())
  const hasExerciseBlocks = exercises.some(hasBlocks)
  const contentType = hasExerciseBlocks ? 'exercises' : mediaFiles.length > 0 ? 'pdf' : 'blocks'
  // Signed-in students resume from the server copy, so progress follows them
  // across shared computers. Guests keep browser-only state.
  const learningStateRefs = viewer?.id
    ? lessonLearningStateRefs(
        lesson.id,
        exercises.map((exercise) => exercise.id),
      )
    : []
  const learningStates = viewer?.id
    ? // A failed read only loses the resume point; the lesson still opens.
      await findLearningStates(String(viewer.id), learningStateRefs).catch(() => ({}))
    : {}
  // Middleware forwards the browser's split-test groups as headers: on a first
  // visit the group cookies are only on the response, out of this render's reach.
  const requestHeaders = await headers()
  const guestTrial =
    !viewer &&
    isGuestTrialLesson(lesson, accessType, exercises) &&
    resolveTryFirstExerciseGroup(requestHeaders.get(TRY_FIRST_EXERCISE_HEADER)) === 'try'
  const startWithGoogle = startsWithGoogleSignIn(
    Boolean(viewer),
    requestHeaders.get(START_BUTTON_HEADER),
  )
  const clientFiles = await resolveLessonClientFiles({
    lesson,
    signedIn: Boolean(viewer),
    mediaFiles,
    answersFile,
    pdfPreviewGroup: requestHeaders.get(PDF_PREVIEW_HEADER),
  })
  // Guests only: their groups go to Mixpanel to tag session recordings.
  const guestGroups = viewer
    ? null
    : {
        startButton: resolveStartButtonGroup(requestHeaders.get(START_BUTTON_HEADER)),
        pdfPreview: resolvePdfPreviewGroup(requestHeaders.get(PDF_PREVIEW_HEADER)),
      }

  const structuredData = lessonStructuredData({
    lesson,
    chapter,
    course,
    accessType,
    description: lessonMetaDescription({ lesson, course, accessType }),
    coursePath: backUrl,
    chapterPath,
    lessonPath: `${chapterPath}/lessons/${lessonSlug}`,
  })
  const chapterLessons = chapterLessonLinks({
    courseLessons,
    current: lesson,
    course,
    chapterPath,
    hiddenLessonIds,
  })

  return (
    <AccessGateProvider
      accessType={accessType}
      courseSlug={courseSlug}
      gatedDelayMs={gatedDelayMs}
      gatedWarningMs={gatedWarningMs}
      allowAnonymousPreview={true}
      onboardingTrigger={{ type: 'lesson', id: lesson.id }}
    >
      {/* Must stay first: seeds localStorage before the lesson reads it. */}
      <LearningStateSeeder key={lesson.id} refs={learningStateRefs} states={learningStates} />
      <JsonLd data={structuredData} />
      <LessonAnalytics
        lessonId={lesson.id}
        courseId={course.id}
        lessonTitle={lesson.title}
        contentType={contentType}
        guestTrial={guestTrial}
      />
      <LessonIntroPage
        lesson={clientFiles.lesson}
        courseTitle={course.title}
        chapterTitle={chapter.title}
        blocks={blocks}
        contentPageBodies={contentPageBodies}
        backUrl={backUrl}
        showChat={showChat}
        formulaSheet={formulaSheet}
        exercises={exercises}
        mediaFiles={clientFiles.mediaFiles}
        answersFile={clientFiles.answersFile}
        guestFiles={clientFiles.guestFiles}
        guestGroups={guestGroups}
        mediaMap={mediaMap}
        courseSlug={courseSlug}
        chapterSlug={chapterSlug}
        lessonSlug={lessonSlug}
        lessonId={lesson.id}
        gradeLevel={course.courseLabel || ''}
        progress={progress}
        nextLesson={nextLesson}
        nextSameTypeLesson={nextSameTypeLesson}
        prerequisites={
          (lesson as Lesson & { prerequisites?: LessonPrerequisite[] }).prerequisites ?? []
        }
        isLocaleFallback={isLocaleFallback}
        lessonLearningIndex={lessonLearningIndex}
        landing={buildLessonLanding(exercises)}
        chapterLessons={chapterLessons}
        guestTrial={guestTrial}
        startWithGoogle={startWithGoogle}
      />
    </AccessGateProvider>
  )
}

export async function generateMetadata({ params, searchParams }: LessonPageProps) {
  const { courseSlug, chapterSlug, lessonSlug } = await params
  const lessonData = await getLessonData({
    courseSlug,
    chapterSlug,
    lessonSlug,
    searchParams: await searchParams,
  })

  if (!lessonData) {
    return {
      title: 'Lesson Not Found',
    }
  }

  const { course, lesson } = lessonData

  const pageTitle = lessonPageTitle(lesson, course)
  const pageDescription = lessonMetaDescription({
    lesson,
    course,
    accessType: resolveAccessType(lesson.accessType, course.accessType),
  })
  const canonicalPath = `/courses/${courseSlug}/chapters/${chapterSlug}/lessons/${lessonSlug}`

  return {
    title: pageTitle,
    description: pageDescription,
    alternates: { canonical: canonicalPath },
    openGraph: mergeOpenGraph({
      type: 'article',
      title: pageTitle,
      description: pageDescription,
      url: canonicalPath,
    }),
  }
}
