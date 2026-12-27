/**
 * The top of the course page in both modes: analytics, the locale-fallback
 * banner, a school student's class badge, and the course title.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import type { Course } from '@/infra/types/content'
import type { UserClassPlacement } from '@/server/services/classroom/user-class-placement'
import { ShareButton } from '@/ui/web/shared/ShareButton'
import { useTranslations } from '@/ui/web/providers/I18n'

import { LocaleFallbackBanner } from '../../../_components/LocaleFallbackBanner'
import { CourseAnalytics } from '../CourseAnalytics'
import { ClassPlacementBadge } from './ClassPlacementBadge'

interface CourseHubHeadingProps {
  course: Course
  isLocaleFallback: boolean
  classPlacement?: UserClassPlacement | null
}

export function CourseHubHeading({
  course,
  isLocaleFallback,
  classPlacement,
}: CourseHubHeadingProps) {
  const tCourses = useTranslations('courses')

  return (
    <>
      <CourseAnalytics courseId={course.id} courseTitle={course.title} />

      {isLocaleFallback && (
        <div className="container mx-auto px-3 sm:px-6 pt-section-sm max-w-5xl">
          <LocaleFallbackBanner isLocaleFallback={isLocaleFallback} />
        </div>
      )}

      {classPlacement && <ClassPlacementBadge placement={classPlacement} />}
      <h1 className="hub-course">
        {course.title}
        <ShareButton title={course.title} ariaLabel={tCourses('shareCourse')} />
      </h1>
    </>
  )
}
