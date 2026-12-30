'use client'

/**
 * The course page, per the home-screen spec and its demo (styles under
 * `.pl-hub`, see `@/ui/web/privateLesson/private-lesson-today.css`): the
 * teacher's greeting, the four actions, the composer, then the student's own
 * lessons — the main one, the upcoming exam and the lesson views (the
 * teacher's picks, by date or by topic, per the recommendation spec; the
 * composer searches them), or the whole course. An action swaps the lessons
 * for its own view (that kind's lessons, or the homework upload); the
 * teacher's photo or line, or the same action again, comes back home.
 */
import { useCurrentUser } from '@/client/hooks/useCurrentUser'
import { useExamCountdown } from '@/client/hooks/useExamCountdown'
import type { LearningMode } from '@/infra/learning-state/learning-mode'
import type { TeacherFeedback } from '@/lib/teacher-feedback/feedbackSentences'
import { SystemLink } from '@/infra/loading/components/SystemLink'
import type { Chapter, Course, Lesson } from '@/infra/types/content'
import type { LessonType } from '@/server/constants/lesson-types'
import type { UserClassPlacement } from '@/server/services/classroom/user-class-placement'
import type { LessonProgress } from '../types'
import { useLocale, useTranslations } from '@/ui/web/providers/I18n'
import { BarChart3, GraduationCap } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { CourseComposer } from '../CourseComposer'
import { CourseActionGrid } from '../CourseHub/CourseActionGrid'
import { CourseExamPrep } from '../CourseHub/CourseExamPrep'
import { CourseExamRow } from '../CourseHub/CourseExamRow'
import { CourseHubHeading } from '../CourseHub/CourseHubHeading'
import { CourseLessonViews } from '../CourseHub/CourseLessonViews'
import {
  type CourseHubAction,
  LESSON_TYPE_BY_ACTION,
  type LessonAction,
  percentOf,
} from '../CourseHub/courseHubTypes'
import { CourseMainLesson } from '../CourseHub/CourseMainLesson'
import { CourseModePanel } from '../CourseHub/CourseModePanel'
import { CourseNextUp } from '../CourseHub/CourseNextUp'
import { CourseTeacherRow } from '../CourseHub/CourseTeacherRow'
import { TeacherFeedbackLine } from '../CourseHub/TeacherFeedbackLine'
import { HomeworkPicker } from '../CourseHub/HomeworkPicker'
import { orderClassLessons } from '../CourseHub/orderClassLessons'
import { pickMainLesson } from '../CourseHub/pickMainLesson'
import { toPlanCourse } from '../CourseHub/planCourse'
import { useClassChapter } from '../CourseHub/useClassChapter'
import { useContinueProgress } from '../CourseHub/useContinueProgress'
import { CONTENT_TABS, CourseTabs, type ContentTab } from '../CourseTabs'
import { LessonListTab } from '../LessonListTab'
import { buildLessonSearchNodes } from '../LessonListTab/buildLessonSearchNodes'
import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { useTeacherProfileLabel } from '@/ui/web/chat/hooks/useTeacherProfileLabel'
import { personaForSlug } from '@/ui/web/privateLesson/teacherPersonas'

import '@/ui/web/privateLesson/private-lesson.css'
import '@/ui/web/privateLesson/private-lesson-hub.css'
import '@/ui/web/privateLesson/private-lesson-finder.css'
import '@/ui/web/privateLesson/private-lesson-today.css'
import '@/ui/web/privateLesson/private-lesson-class.css'

interface CoursePageContentProps {
  course: Course
  chapters: Chapter[]
  lessons: Lesson[]
  courseSlug: string
  lessonProgressMap?: Record<string, LessonProgress>
  isLocaleFallback?: boolean
  /**
   * Pre-resolved buy URL for the parent course's locked lessons. Resolved
   * server-side once per render; forwarded to LessonListTab → CourseLessonCard
   * so the per-card CTA routes to the right product instead of /products.
   */
  purchaseHref?: string
  /** The viewer's school and class; null for a guest or a student on no class. */
  classPlacement?: UserClassPlacement | null
  /** 'solo' for a school student who switched here; null for anyone on no class roster. */
  learningMode?: LearningMode | null
  /** The teacher's line about the student's last lesson; null for none. */
  teacherFeedback?: TeacherFeedback | null
  /** Today's school week, worked out on the server (see schoolWeekInIsrael). */
  schoolWeek: number
}

const LESSON_TYPE_BY_TAB = { learn: 'learning', practice: 'practice', exams: 'exam' } as const

export function CoursePageContent({
  course,
  chapters,
  lessons,
  courseSlug,
  lessonProgressMap = {},
  isLocaleFallback = false,
  purchaseHref,
  classPlacement,
  learningMode,
  teacherFeedback = null,
  schoolWeek,
}: CoursePageContentProps) {
  const t = useTranslations('coursePage')
  const locale = useLocale()
  // Persist the full course's tab per-course so returning from a lesson via
  // "back to home page" lands on the originating tab. SSR starts on 'learn'
  // (default), then a mount-time effect swaps to the stored value — avoids a
  // hydration mismatch vs. reading localStorage during render.
  const [activeTab, setActiveTab] = useState<ContentTab>('learn')
  useEffect(() => {
    const raw = readStoredCourseTab(courseSlug)
    if (raw && raw !== activeTab) setActiveTab(raw)
    // Only on mount: later tab changes are written below, not re-read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseSlug])
  useEffect(() => {
    writeStoredCourseTab(courseSlug, activeTab)
  }, [courseSlug, activeTab])

  const searchNodes = useMemo(
    () => buildLessonSearchNodes({ chapters, lessons }),
    [chapters, lessons],
  )
  const planCourse = useMemo(
    () => toPlanCourse(course, courseSlug, searchNodes),
    [course, courseSlug, searchNodes],
  )
  const classChapters = useMemo(() => learningChapters(searchNodes), [searchNodes])
  // The views list every lesson the student can open, chapter by chapter in course order.
  const viewLessons = useMemo(
    () => orderClassLessons(chapters, searchNodes),
    [chapters, searchNodes],
  )

  const { user, isLoading: isAuthLoading } = useCurrentUser()
  const { slug: teacherSlug, resolved: teacherResolved } = useTeacherProfileLabel(
    Boolean(user),
    isAuthLoading,
  )
  const progress = useContinueProgress(lessons, course.courseLabel || '', lessonProgressMap)
  const exams = useExamCountdown(course.id)
  const [classChapter, chooseClassChapter] = useClassChapter(course.id)
  const main = useMemo(
    () => pickMainLesson(searchNodes, progress, classChapter),
    [searchNodes, progress, classChapter],
  )
  // Exams hold a date and a free label only, so the recommender uses the course's exam lessons.
  const exam = useMemo(
    () => (exams.daysUntil !== null ? { daysUntil: exams.daysUntil, topics: [] } : null),
    [exams.daysUntil],
  )

  const [mode, setMode] = useState<CourseHubAction | null>(null)
  const [fullCourse, setFullCourse] = useState(false)
  const [query, setQuery] = useState('')
  // Bumped to empty the composer along with the query (it keeps its own text).
  const [composerReset, setComposerReset] = useState(0)
  const lessonMode: LessonAction | null = mode && mode !== 'homework' ? mode : null
  const clearSearch = () => {
    setQuery('')
    setComposerReset((count) => count + 1)
  }
  const goHome = () => {
    setMode(null)
    setFullCourse(false)
    clearSearch()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const selectAction = (action: CourseHubAction) => {
    if (mode === action) return goHome()
    setMode(action)
    setQuery('')
  }

  const loginHref = `/login?returnTo=${encodeURIComponent(`/courses/${courseSlug}`)}`
  const composerNodes = useMemo(
    () =>
      lessonMode
        ? searchNodes.filter((n) => n.lessonType === LESSON_TYPE_BY_ACTION[lessonMode])
        : searchNodes,
    [lessonMode, searchNodes],
  )
  const learning = searchNodes.filter((n) => n.lessonType === 'learning')
  const returning = Object.values(progress).some((p) => p.percent > 0 || Boolean(p.lastOpenedAt))

  const lessonListFor = (lessonType: LessonType) => (
    <LessonListTab
      key={lessonType}
      lessons={lessons}
      chapters={chapters}
      courseSlug={courseSlug}
      courseId={course.id}
      courseAccessType={course.accessType}
      gradeLevel={course.courseLabel || ''}
      lessonProgressMap={lessonProgressMap}
      lessonType={lessonType}
      purchaseHref={purchaseHref}
    />
  )

  const homeLead = (
    <>
      <CourseMainLesson
        main={main}
        progress={progress}
        courseSlug={courseSlug}
        chapters={classChapters}
        onPickChapter={chooseClassChapter}
      />
      {exams.nearestExam && exams.daysUntil !== null && (
        <CourseExamRow
          exam={exams.nearestExam}
          daysUntil={exams.daysUntil}
          onOpen={() => selectAction('exams')}
        />
      )}
    </>
  )

  return (
    <div className="pl-hub" dir={locale === 'he' ? 'rtl' : 'ltr'}>
      <CourseHubHeading
        course={course}
        isLocaleFallback={isLocaleFallback}
        classPlacement={classPlacement}
        learningMode={learningMode}
      />

      {searchNodes.length > 0 && (
        <div className="hub-today">
          <CourseTeacherRow
            persona={personaForSlug(teacherSlug)}
            teacherPending={!teacherResolved}
            studentName={user?.name?.trim().split(/\s+/)[0] || null}
            returning={returning}
            atHome={!mode && !fullCourse}
            onHome={goHome}
            feedback={
              teacherFeedback &&
              !mode &&
              !fullCourse && (
                <TeacherFeedbackLine
                  feedback={teacherFeedback}
                  node={searchNodes.find((n) => n.lesson.id === teacherFeedback.lessonId) ?? null}
                  courseSlug={courseSlug}
                  // The main lesson card below already links to its lesson.
                  linkedLessonId={main.node?.lesson.id}
                />
              )
            }
          />
          <CourseActionGrid active={mode} onSelect={selectAction} />

          {lessonMode && <p className="mode-caption">{t(`hub.mode.caption.${lessonMode}`)}</p>}
          {/* Homework is photo / file only: its screen uploads on its own. */}
          {mode !== 'homework' && (
            <CourseComposer
              key={`composer-${mode ?? 'home'}-${composerReset}`}
              nodes={composerNodes}
              courseId={course.id}
              courseSlug={courseSlug}
              courseTitle={course.title}
              onOpenExams={() => setMode('exams')}
              isSignedIn={Boolean(user)}
              placeholder={
                lessonMode ? t(`hub.mode.placeholder.${lessonMode}`) : t('hub.views.placeholder')
              }
              // At home the lesson views show what was asked for; the whole course keeps the list.
              hideResults={Boolean(lessonMode) || !fullCourse}
              onQueryChange={setQuery}
            />
          )}

          {mode === 'homework' ? (
            <HomeworkPicker courseId={course.id} isSignedIn={Boolean(user)} loginHref={loginHref} />
          ) : lessonMode ? (
            <CourseModePanel
              key={`panel-${lessonMode}`}
              action={lessonMode}
              nodes={searchNodes}
              progress={progress}
              anchor={main.node}
              courseSlug={courseSlug}
              query={query}
              browseContent={lessonListFor(LESSON_TYPE_BY_ACTION[lessonMode])}
              extras={
                lessonMode === 'exams' ? (
                  <CourseExamPrep
                    nearestExam={exams.nearestExam}
                    daysUntil={exams.daysUntil}
                    onAddExam={exams.addExam}
                    planCourse={planCourse}
                    isSignedIn={Boolean(user)}
                    loginHref={loginHref}
                  />
                ) : undefined
              }
            />
          ) : (
            <>
              <CourseNextUp
                lead={homeLead}
                views={
                  viewLessons.length > 0 ? (
                    <CourseLessonViews
                      lessons={viewLessons}
                      progress={progress}
                      courseSlug={courseSlug}
                      week={schoolWeek}
                      parallelTopics={course.parallelTopics}
                      exam={exam}
                      query={query}
                      onClearSearch={clearSearch}
                    />
                  ) : null
                }
                fullCourse={fullCourse}
                onToggleFullCourse={() => setFullCourse((open) => !open)}
                fullCourseContent={
                  <>
                    <CourseTabs activeTab={activeTab} onTabChange={setActiveTab} />
                    {lessonListFor(LESSON_TYPE_BY_TAB[activeTab])}
                  </>
                }
                learnedCount={learning.filter((n) => percentOf(progress, n) >= 100).length}
                learningTotal={learning.length}
              />
              <div className="hub-links">
                <SystemLink href={`/stats?courseId=${course.id}`} className="demo-view">
                  <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('statsAndPerformance')}
                </SystemLink>
                <SystemLink href="/study-plan" className="demo-view">
                  <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('upcomingExam')}
                </SystemLink>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

/** The chapters with learning lessons, in course order: what a class can be on. */
function learningChapters(nodes: LessonSearchNode[]): Array<{ slug: string; title: string }> {
  const seen = new Map<string, string>()
  for (const node of nodes) {
    if (node.lessonType !== 'learning' || !node.chapterSlug || seen.has(node.chapterSlug)) continue
    seen.set(node.chapterSlug, node.chapterTitle ?? node.chapterSlug)
  }
  return [...seen].map(([slug, title]) => ({ slug, title }))
}

const TAB_STORAGE_PREFIX = 'aguy:courseTab:'

function readStoredCourseTab(courseSlug: string): ContentTab | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(`${TAB_STORAGE_PREFIX}${courseSlug}`)
    // A stored 'ask' (the old fourth tab) falls back to the default.
    return (CONTENT_TABS as readonly string[]).includes(raw ?? '') ? (raw as ContentTab) : null
  } catch {
    return null
  }
}

function writeStoredCourseTab(courseSlug: string, tab: ContentTab): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(`${TAB_STORAGE_PREFIX}${courseSlug}`, tab)
  } catch {
    // Private-mode / quota exceeded: silently drop; non-essential UX.
  }
}
