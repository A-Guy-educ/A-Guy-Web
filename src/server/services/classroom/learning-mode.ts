/**
 * The class / solo switch of a school student (see `@/infra/learning-state/learning-mode`).
 * Only students on a class roster have one; it is stored per student in the
 * learning-state store, not in the browser, because schools share computers.
 *
 * @fileType service
 * @domain classroom
 * @pattern service
 * @ai-summary Reads and saves a class student's class / solo mode; null for anyone on no roster. Switching to class also points the student back at their class's course.
 */

import { ObjectId } from 'mongodb'

import { getContentDb } from '@/infra/db/content-db'
import {
  LEARNING_MODE_REF,
  parseLearningMode,
  type LearningMode,
} from '@/infra/learning-state/learning-mode'
import { learningStateId } from '@/infra/learning-state/refs'
import { findLearningStates, saveLearningStates } from '@/server/services/learning-state'
import { setCurrentCourse } from '@/server/services/user-course-selection'
import { idCandidates } from '@/server/web-api/progress'

import { findStudentClassCourse } from './class-enrollment'

const CLASSES_COLLECTION = 'classes'

/** On any class roster as a student (teachers on a roster don't count). */
async function isClassStudent(userId: string): Promise<boolean> {
  const db = await getContentDb()
  const match = await db
    .collection(CLASSES_COLLECTION)
    .findOne({ students: { $in: idCandidates(userId) } }, { projection: { _id: 1 } })
  return match !== null
}

/** The mode the student last picked, class when they never picked one. */
export async function findStoredLearningMode(userId: string): Promise<LearningMode> {
  const states = await findLearningStates(userId, [LEARNING_MODE_REF])
  return parseLearningMode(states[learningStateId(LEARNING_MODE_REF)])
}

/** The student's mode, or null when they are on no class roster (always solo, no switch). */
export async function getLearningMode(userId: string): Promise<LearningMode | null> {
  if (!(await isClassStudent(userId))) return null
  return findStoredLearningMode(userId)
}

export type SetLearningModeResult =
  | { status: 'saved'; mode: LearningMode; classCourseSlug: string | null }
  | { status: 'not_class_student' }

/**
 * Saves the student's pick. Switching to class also makes the class's course
 * their current one, so /home lands on the class's lessons even after solo
 * mode took them to another course; its slug comes back for the redirect.
 */
export async function setLearningMode(
  userId: string,
  mode: LearningMode,
): Promise<SetLearningModeResult> {
  if (!(await isClassStudent(userId))) return { status: 'not_class_student' }

  const classCourse = mode === 'class' ? await findStudentClassCourse(userId) : null
  await Promise.all([
    saveLearningStates(userId, [{ ...LEARNING_MODE_REF, state: { mode } }]),
    classCourse && ObjectId.isValid(classCourse.id)
      ? setCurrentCourse(userId, new ObjectId(classCourse.id))
      : undefined,
  ])
  return { status: 'saved', mode, classCourseSlug: classCourse?.slug ?? null }
}
