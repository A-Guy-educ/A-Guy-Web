import '@/infra/config/server-init'

import { notFound } from 'next/navigation'
import { getSystemLocale } from '@/i18n/server-locale'
import { isValidContentLocale } from '@/infra/types/content'
import { queryCourseBySlugWithFallback } from '@/server/repos/queries/courses'
import { queryChaptersByCourse } from '@/server/repos/queries/chapters'
import { queryLessonsByCourse } from '@/server/repos/queries/lessons'
import { queryPurchaseHrefForCourse } from '@/server/repos/queries/products'
import { SystemParams } from '@/infra/config/system-params'
import { getAuthenticatedUserServer } from '@/server/utils/access-gate-server'
import { AccessGateProvider } from '@/ui/web/auth/AccessGateProvider'
import { stripHtml } from '@/utils/strip-html'
import { getContentDb, objectIdFromString, relationId } from '@/infra/db/content-db'
import { findUserProgress } from '@/server/web-api/progress'
import { findLessonChatPercents } from '@/server/services/learning-state'
import {
  getHiddenLessonIdsForStudent,
  withoutHiddenLessons,
} from '@/server/services/classroom/class-lesson-visibility'
import { getUserClassPlacement } from '@/server/services/classroom/user-class-placement'
import { getLearningMode } from '@/server/services/classroom/learning-mode'
import { getTeacherFeedback } from '@/server/services/teacher-feedback'
import { logger } from '@/infra/utils/logger'
import { schoolWeekInIsrael } from '@/lib/lesson-recommendations/schoolWeek'
import { CourseClassContent } from './_components/CourseClassContent'
import { CoursePageContent } from './_components/CoursePageContent'
import type { LessonProgress } from './_components/types'
import { mergeOpenGraph } from '@/infra/utils/mergeOpenGraph'

export const dynamic = 'force-dynamic'

interface CoursePageProps {
  params: Promise<{
    courseSlug: string
  }>
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { courseSlug } = await params
  const locale = await getSystemLocale()
  const contentLocale = isValidContentLocale(locale) ? locale : undefined
  const { course, isLocaleFallback } = await queryCourseBySlugWithFallback({
    slug: courseSlug,
    locale: contentLocale,
  })

  if (!course) {
    notFound()
  }

  // Course page gate is universal — all courses require registration only.
  // Paid gating is per-lesson: `course.accessType` is the lesson-level default,
  // resolved inside the lesson page via resolveAccessType(lesson, course).
  // Locked cards on this landing show a paywall CTA but the page itself renders.
  const courseAccessType = 'mandatory'
  const [gatedDelayMs, gatedWarningMs] = await Promise.all([
    SystemParams.getGatedDelayMs(),
    SystemParams.getGatedWarningMs(),
  ])

  const viewer = getAuthenticatedUserServer().then(({ user }) => user)
  const [chapters, courseLessons, hiddenLessonIds, classPlacement, learningMode] =
    await Promise.all([
      queryChaptersByCourse({ courseId: course.id }),
      queryLessonsByCourse({ courseId: course.id }),
      viewer.then((user) => getHiddenLessonIdsForStudent(user, course.id)),
      // A class's students (in class mode) and teachers see their school and class at the top.
      viewer.then((user) => (user?.id ? getUserClassPlacement(String(user.id)) : null)),
      viewer.then((user) => (user?.id ? getLearningMode(String(user.id)) : null)),
    ])
  const lessons = withoutHiddenLessons(courseLessons, hiddenLessonIds)

  // Fetch lesson progress: exercises completed / total exercises per lesson.
  // Scoped to the course's grade label so users with progress under multiple
  // grade buckets (one user-progress doc per grade) read the right one.
  const [lessonProgressMap, teacherFeedback] = await Promise.all([
    buildLessonProgressMap(
      lessons.map((l) => l.id),
      course.courseLabel || '',
    ),
    // The teacher's word on the last lesson; failing it only drops the line.
    viewer.then((user) =>
      user?.id
        ? getTeacherFeedback(
            String(user.id),
            course.id,
            lessons.map((l) => l.id),
          ).catch((err) => {
            logger.error({ err }, 'Failed to pick the course page teacher feedback')
            return null
          })
        : null,
    ),
  ])

  // Resolve the cheapest active product that unlocks this course — drives the
  // locked-lesson paywall CTA. Reverse-lookup because the course has no
  // back-ref to product. Falls back to /products when no product matches or
  // the query errors; never throws.
  const purchaseSlug = await queryPurchaseHrefForCourse({ courseId: course.id })
  const purchaseHref = purchaseSlug ? `/products/${purchaseSlug}` : undefined

  return (
    <AccessGateProvider
      accessType={courseAccessType}
      courseSlug={courseSlug}
      gatedDelayMs={gatedDelayMs}
      gatedWarningMs={gatedWarningMs}
      onboardingTrigger={{ type: 'course', id: course.id }}
    >
      {/* A school student in class mode sees only the chat box and the class's lessons. */}
      {learningMode === 'class' ? (
        <CourseClassContent
          course={course}
          chapters={chapters}
          lessons={lessons}
          courseSlug={courseSlug}
          lessonProgressMap={lessonProgressMap}
          isLocaleFallback={isLocaleFallback}
          classPlacement={classPlacement}
          teacherFeedback={teacherFeedback}
          schoolWeek={schoolWeekInIsrael()}
        />
      ) : (
        <CoursePageContent
          course={course}
          chapters={chapters}
          lessons={lessons}
          courseSlug={courseSlug}
          lessonProgressMap={lessonProgressMap}
          isLocaleFallback={isLocaleFallback}
          purchaseHref={purchaseHref}
          // Solo mode is the private-tutor site: no class badge.
          classPlacement={learningMode === 'solo' ? null : classPlacement}
          learningMode={learningMode}
          teacherFeedback={teacherFeedback}
        />
      )}
    </AccessGateProvider>
  )
}

/**
 * Build a map of lessonId → { completed, total, percent, lastOpenedAt } based
 * on exercise counts and user-progress records.
 */
async function buildLessonProgressMap(
  lessonIds: string[],
  gradeLevel: string,
): Promise<Record<string, LessonProgress>> {
  const result: Record<string, LessonProgress> = {}
  for (const lessonId of lessonIds) {
    result[lessonId] = { completed: 0, total: 0, percent: 0 }
  }

  const { user } = await getAuthenticatedUserServer()
  if (!user?.id || lessonIds.length === 0) return result

  const db = await getContentDb()
  const exercises = await db
    .collection('exercises')
    .find({ lesson: { $in: lessonIds.map(objectIdFromString) } }, { projection: { lesson: 1 } })
    .toArray()
  const lessonExerciseIds = new Map<string, string[]>()
  for (const exercise of exercises) {
    const lessonId = relationId(exercise.lesson)
    if (!lessonId) continue
    const ids = lessonExerciseIds.get(lessonId) ?? []
    ids.push(exercise._id.toString())
    lessonExerciseIds.set(lessonId, ids)
  }

  const progress = await findUserProgress(user.id, gradeLevel || 'default')
  const records = progress?.progressRecords ?? []
  const completedExerciseIds = new Set(
    records
      .filter((record) => record.recordType === 'exercise' && record.status === 'completed')
      .map((record) => record.recordId),
  )
  const lastOpenedAt = new Map(
    records
      .filter((record) => record.recordType === 'lesson' && record.lastAccessedAt)
      .map((record) => [record.recordId, record.lastAccessedAt as string]),
  )

  // Chat-view lessons record progress in learning state, not exercise records.
  const chatPercents = await findLessonChatPercents(user.id, lessonIds).catch(
    () => ({}) as Record<string, number>,
  )

  for (const lessonId of lessonIds) {
    const exerciseIds = lessonExerciseIds.get(lessonId) ?? []
    const completed = exerciseIds.filter((id) => completedExerciseIds.has(id)).length
    const total = exerciseIds.length
    const exercisePercent = total > 0 ? Math.round((completed / total) * 100) : 0
    result[lessonId] = {
      completed,
      total,
      percent: Math.max(exercisePercent, chatPercents[lessonId] ?? 0),
      ...(lastOpenedAt.has(lessonId) ? { lastOpenedAt: lastOpenedAt.get(lessonId) } : {}),
    }
  }

  return result
}

export async function generateMetadata({ params }: CoursePageProps) {
  const { courseSlug } = await params
  const locale = await getSystemLocale()
  const contentLocale = isValidContentLocale(locale) ? locale : undefined
  const { course } = await queryCourseBySlugWithFallback({
    slug: courseSlug,
    locale: contentLocale,
  })

  if (!course) {
    return { title: 'Course Not Found' }
  }

  const pageTitle = course.meta?.title || course.title
  const pageDescription =
    course.meta?.description || (course.description ? stripHtml(course.description) : undefined)
  const canonicalPath = `/courses/${courseSlug}`

  return {
    title: pageTitle,
    description: pageDescription,
    alternates: { canonical: canonicalPath },
    openGraph: mergeOpenGraph({
      type: 'website',
      title: pageTitle,
      description: pageDescription,
      url: canonicalPath,
    }),
  }
}
