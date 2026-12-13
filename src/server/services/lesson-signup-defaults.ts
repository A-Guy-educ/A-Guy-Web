/**
 * Lesson Sign-up Defaults
 *
 * @fileType service
 * @domain onboarding
 * @pattern service
 * @ai-summary A new account that signed up from a lesson skips onboarding (getOnboardingRedirect), so sign-up fills in what onboarding would have asked: the first demo teacher and the lesson's course. No exam date.
 */

import type { SafeDestination } from '@/infra/auth/oauth_sanitize'
import { lessonCourseSlug } from '@/infra/onboarding/redirect'
import { logger } from '@/infra/utils/logger/logger'
import { findCourseBySlug } from '@/server/services/course-access'
import { setCurrentCourse } from '@/server/services/user-course-selection'
import { findTeacherProfileBySlug, setTeacherProfile } from '@/server/services/user-settings'

/** החופר: the first of the /start wizard's three teachers. */
export const LESSON_SIGNUP_TEACHER_SLUG = 'teacher_patient'

/**
 * Give a new account that signed up from a lesson the default teacher and the
 * lesson's course. Does nothing for any other destination. Best effort: a
 * failure is logged and never blocks the sign-in.
 */
export async function applyLessonSignupDefaults(input: {
  userId: string
  destination: SafeDestination
  /** Picks the teacher profile's language variant; defaults to Hebrew. */
  locale?: string
}): Promise<void> {
  const courseSlug = lessonCourseSlug(input.destination)
  if (!courseSlug) return

  try {
    const [course, profile] = await Promise.all([
      findCourseBySlug(courseSlug),
      findTeacherProfileBySlug(LESSON_SIGNUP_TEACHER_SLUG, input.locale || 'he'),
    ])
    await Promise.all([
      profile ? setTeacherProfile(input.userId, profile._id) : undefined,
      course ? setCurrentCourse(input.userId, course._id) : undefined,
    ])
  } catch (error) {
    logger.error({ err: error, courseSlug }, 'Lesson sign-up defaults failed')
  }
}
