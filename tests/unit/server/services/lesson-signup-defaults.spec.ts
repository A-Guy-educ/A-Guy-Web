/**
 * A new account that signed up from a lesson gets what onboarding would have
 * asked: the first demo teacher and the lesson's course (no exam date).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { SafeDestination } from '@/infra/auth/oauth_sanitize'

const mocks = vi.hoisted(() => ({
  findCourseBySlug: vi.fn(),
  findTeacherProfileBySlug: vi.fn(),
  setTeacherProfile: vi.fn(),
  setCurrentCourse: vi.fn(),
  logError: vi.fn(),
}))

vi.mock('@/server/services/course-access', () => ({ findCourseBySlug: mocks.findCourseBySlug }))
vi.mock('@/server/services/user-settings', () => ({
  findTeacherProfileBySlug: mocks.findTeacherProfileBySlug,
  setTeacherProfile: mocks.setTeacherProfile,
}))
vi.mock('@/server/services/user-course-selection', () => ({
  setCurrentCourse: mocks.setCurrentCourse,
}))
vi.mock('@/infra/utils/logger/logger', () => ({ logger: { error: mocks.logError } }))

import {
  applyLessonSignupDefaults,
  LESSON_SIGNUP_TEACHER_SLUG,
} from '@/server/services/lesson-signup-defaults'

const USER_ID = '507f191e810c19729de860ea'
const COURSE_ID = { toString: () => 'course-t1' }
const PROFILE_ID = { toString: () => 'profile-patient' }
const LESSON = '/courses/T1/chapters/geometry/lessons/makbiliot?start=1' as SafeDestination

beforeEach(() => {
  vi.clearAllMocks()
  mocks.findCourseBySlug.mockResolvedValue({ _id: COURSE_ID, slug: 'T1' })
  mocks.findTeacherProfileBySlug.mockResolvedValue({ _id: PROFILE_ID })
})

describe('applyLessonSignupDefaults', () => {
  it("gives the default teacher (החופר) and the lesson's course", async () => {
    await applyLessonSignupDefaults({ userId: USER_ID, destination: LESSON, locale: 'en' })

    expect(LESSON_SIGNUP_TEACHER_SLUG).toBe('teacher_patient')
    expect(mocks.findCourseBySlug).toHaveBeenCalledWith('T1')
    expect(mocks.findTeacherProfileBySlug).toHaveBeenCalledWith('teacher_patient', 'en')
    expect(mocks.setTeacherProfile).toHaveBeenCalledWith(USER_ID, PROFILE_ID)
    expect(mocks.setCurrentCourse).toHaveBeenCalledWith(USER_ID, COURSE_ID)
  })

  it('reads the Hebrew teacher profile when no locale is known', async () => {
    await applyLessonSignupDefaults({ userId: USER_ID, destination: LESSON })
    expect(mocks.findTeacherProfileBySlug).toHaveBeenCalledWith('teacher_patient', 'he')
  })

  it('does nothing for a sign-up that did not start on a lesson', async () => {
    await applyLessonSignupDefaults({
      userId: USER_ID,
      destination: '/courses/T1' as SafeDestination,
    })
    expect(mocks.findCourseBySlug).not.toHaveBeenCalled()
    expect(mocks.setTeacherProfile).not.toHaveBeenCalled()
    expect(mocks.setCurrentCourse).not.toHaveBeenCalled()
  })

  it('still sets the teacher when the course is gone, and vice versa', async () => {
    mocks.findCourseBySlug.mockResolvedValue(null)
    await applyLessonSignupDefaults({ userId: USER_ID, destination: LESSON })
    expect(mocks.setTeacherProfile).toHaveBeenCalled()
    expect(mocks.setCurrentCourse).not.toHaveBeenCalled()

    vi.clearAllMocks()
    mocks.findCourseBySlug.mockResolvedValue({ _id: COURSE_ID })
    mocks.findTeacherProfileBySlug.mockResolvedValue(null)
    await applyLessonSignupDefaults({ userId: USER_ID, destination: LESSON })
    expect(mocks.setTeacherProfile).not.toHaveBeenCalled()
    expect(mocks.setCurrentCourse).toHaveBeenCalledWith(USER_ID, COURSE_ID)
  })

  it('never blocks the sign-in: a failure is logged', async () => {
    mocks.setCurrentCourse.mockRejectedValue(new Error('db down'))
    await expect(
      applyLessonSignupDefaults({ userId: USER_ID, destination: LESSON }),
    ).resolves.toBeUndefined()
    expect(mocks.logError).toHaveBeenCalled()
  })
})
