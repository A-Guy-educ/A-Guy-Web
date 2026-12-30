'use client'

/**
 * The course page in class mode ("הכיתה החדשה"), per the school and
 * course-date demos: the class / solo switch, a greeting with a link into the
 * current lesson, the chat box — which also searches the lessons — and the
 * lessons the class's teacher left open (the server already dropped the
 * hidden ones) as recommendations, by date or by topic — and nothing else.
 * The actions, main lesson and exam prep belong to solo mode, the regular
 * course page (CoursePageContent).
 */
import { useMemo, useRef, useState } from 'react'

import { useCurrentUser } from '@/client/hooks/useCurrentUser'
import { useExamCountdown } from '@/client/hooks/useExamCountdown'
import type { Chapter, Course, Lesson } from '@/infra/types/content'
import type { TeacherFeedback } from '@/lib/teacher-feedback/feedbackSentences'
import type { UserClassPlacement } from '@/server/services/classroom/user-class-placement'
import { useTeacherProfileLabel } from '@/ui/web/chat/hooks/useTeacherProfileLabel'
import { personaForSlug } from '@/ui/web/privateLesson/teacherPersonas'
import { useLocale, useTranslations } from '@/ui/web/providers/I18n'

import { CourseComposer } from '../CourseComposer'
import { CourseClassLessons } from '../CourseHub/CourseClassLessons'
import { CourseClassWelcome } from '../CourseHub/CourseClassWelcome'
import { TeacherFeedbackLine } from '../CourseHub/TeacherFeedbackLine'
import { CourseHubHeading } from '../CourseHub/CourseHubHeading'
import { percentOf } from '../CourseHub/courseHubTypes'
import { orderClassLessons, pickClassLesson } from '../CourseHub/orderClassLessons'
import { useContinueProgress } from '../CourseHub/useContinueProgress'
import { buildLessonSearchNodes } from '../LessonListTab/buildLessonSearchNodes'
import type { LessonProgress } from '../types'

import '@/ui/web/privateLesson/private-lesson.css'
import '@/ui/web/privateLesson/private-lesson-hub.css'
import '@/ui/web/privateLesson/private-lesson-finder.css'
import '@/ui/web/privateLesson/private-lesson-today.css'
import '@/ui/web/privateLesson/private-lesson-class.css'

interface CourseClassContentProps {
  course: Course
  chapters: Chapter[]
  lessons: Lesson[]
  courseSlug: string
  lessonProgressMap?: Record<string, LessonProgress>
  isLocaleFallback?: boolean
  /** The student's school and class, shown at the top. */
  classPlacement?: UserClassPlacement | null
  /** The teacher's line about the student's last lesson; null for none. */
  teacherFeedback?: TeacherFeedback | null
  /** Today's school week, worked out on the server (see schoolWeekInIsrael). */
  schoolWeek: number
}

export function CourseClassContent({
  course,
  chapters,
  lessons,
  courseSlug,
  lessonProgressMap = {},
  isLocaleFallback = false,
  classPlacement,
  teacherFeedback = null,
  schoolWeek,
}: CourseClassContentProps) {
  const locale = useLocale()
  const t = useTranslations('coursePage.hub.class')
  const { user, isLoading: isAuthLoading } = useCurrentUser()
  const { slug: teacherSlug, resolved: teacherResolved } = useTeacherProfileLabel(
    Boolean(user),
    isAuthLoading,
  )
  const listRef = useRef<HTMLElement>(null)

  const searchNodes = useMemo(
    () => buildLessonSearchNodes({ chapters, lessons }),
    [chapters, lessons],
  )
  const classLessons = useMemo(
    () => orderClassLessons(chapters, searchNodes),
    [chapters, searchNodes],
  )
  const progress = useContinueProgress(lessons, course.courseLabel || '', lessonProgressMap)
  const current = useMemo(() => pickClassLesson(classLessons, progress), [classLessons, progress])
  const returning = Object.values(progress).some((p) => p.percent > 0 || Boolean(p.lastOpenedAt))
  const exams = useExamCountdown(course.id)
  // Exams hold a date and a free label only, so the recommender uses the course's exam lessons.
  const exam = useMemo(
    () => (exams.daysUntil !== null ? { daysUntil: exams.daysUntil, topics: [] } : null),
    [exams.daysUntil],
  )
  // What the student types in the chat box searches the lessons below.
  const [query, setQuery] = useState('')
  const [composerKey, setComposerKey] = useState(0)
  const clearSearch = () => {
    setQuery('')
    setComposerKey((key) => key + 1)
  }

  return (
    <div className="pl-hub" dir={locale === 'he' ? 'rtl' : 'ltr'}>
      <CourseHubHeading
        course={course}
        isLocaleFallback={isLocaleFallback}
        classPlacement={classPlacement}
        learningMode="class"
      />

      <div className="hub-today class-today">
        <CourseClassWelcome
          persona={personaForSlug(teacherSlug)}
          teacherPending={!teacherResolved}
          studentName={user?.name?.trim().split(/\s+/)[0] || null}
          returning={returning}
          current={current}
          currentStarted={current ? percentOf(progress, current) > 0 : false}
          courseSlug={courseSlug}
          feedback={
            teacherFeedback && (
              <TeacherFeedbackLine
                feedback={teacherFeedback}
                node={searchNodes.find((n) => n.lesson.id === teacherFeedback.lessonId) ?? null}
                courseSlug={courseSlug}
                // The greeting's own link already leads into the current lesson.
                linkedLessonId={current?.lesson.id}
              />
            )
          }
        />
        <CourseComposer
          key={composerKey}
          nodes={searchNodes}
          courseId={course.id}
          courseSlug={courseSlug}
          courseTitle={course.title}
          // The exams are in the class's list; there is no exam prep view here.
          onOpenExams={() => listRef.current?.scrollIntoView({ behavior: 'smooth' })}
          isSignedIn={Boolean(user)}
          placeholder={t('placeholder')}
          hideResults
          onQueryChange={setQuery}
        />
        <CourseClassLessons
          ref={listRef}
          lessons={classLessons}
          current={current}
          progress={progress}
          courseSlug={courseSlug}
          week={schoolWeek}
          parallelTopics={course.parallelTopics}
          exam={exam}
          query={query}
          onClearSearch={clearSearch}
        />
      </div>
    </div>
  )
}
