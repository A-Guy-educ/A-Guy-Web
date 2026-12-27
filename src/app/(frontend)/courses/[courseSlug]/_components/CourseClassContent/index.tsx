'use client'

/**
 * The course page in class mode (a school student's "בית ספר"): the chat box
 * and the lessons the class's teacher left open — the server already dropped
 * the hidden ones — and nothing else. The actions, main lesson and exam prep
 * belong to solo mode, the regular course page (CoursePageContent).
 */
import { useMemo, useRef } from 'react'

import { useCurrentUser } from '@/client/hooks/useCurrentUser'
import type { Chapter, Course, Lesson } from '@/infra/types/content'
import type { UserClassPlacement } from '@/server/services/classroom/user-class-placement'
import { useLocale } from '@/ui/web/providers/I18n'

import { CourseComposer } from '../CourseComposer'
import { CourseClassLessons } from '../CourseHub/CourseClassLessons'
import { CourseHubHeading } from '../CourseHub/CourseHubHeading'
import { groupClassLessons } from '../CourseHub/groupClassLessons'
import { useContinueProgress } from '../CourseHub/useContinueProgress'
import { buildLessonSearchNodes } from '../LessonListTab/buildLessonSearchNodes'
import type { LessonProgress } from '../types'

import '@/ui/web/privateLesson/private-lesson.css'
import '@/ui/web/privateLesson/private-lesson-hub.css'
import '@/ui/web/privateLesson/private-lesson-finder.css'
import '@/ui/web/privateLesson/private-lesson-today.css'

interface CourseClassContentProps {
  course: Course
  chapters: Chapter[]
  lessons: Lesson[]
  courseSlug: string
  lessonProgressMap?: Record<string, LessonProgress>
  isLocaleFallback?: boolean
  classPlacement?: UserClassPlacement | null
}

export function CourseClassContent({
  course,
  chapters,
  lessons,
  courseSlug,
  lessonProgressMap = {},
  isLocaleFallback = false,
  classPlacement,
}: CourseClassContentProps) {
  const locale = useLocale()
  const { user } = useCurrentUser()
  const listRef = useRef<HTMLElement>(null)

  const searchNodes = useMemo(
    () => buildLessonSearchNodes({ chapters, lessons }),
    [chapters, lessons],
  )
  const groups = useMemo(() => groupClassLessons(chapters, searchNodes), [chapters, searchNodes])
  const progress = useContinueProgress(lessons, course.courseLabel || '', lessonProgressMap)

  return (
    <div className="pl-hub" dir={locale === 'he' ? 'rtl' : 'ltr'}>
      <CourseHubHeading
        course={course}
        isLocaleFallback={isLocaleFallback}
        classPlacement={classPlacement}
      />

      <div className="hub-today">
        <CourseComposer
          nodes={searchNodes}
          courseId={course.id}
          courseSlug={courseSlug}
          courseTitle={course.title}
          // The exams are in the class's list; there is no exam prep view here.
          onOpenExams={() => listRef.current?.scrollIntoView({ behavior: 'smooth' })}
          isSignedIn={Boolean(user)}
        />
        <CourseClassLessons
          ref={listRef}
          groups={groups}
          progress={progress}
          courseSlug={courseSlug}
        />
      </div>
    </div>
  )
}
