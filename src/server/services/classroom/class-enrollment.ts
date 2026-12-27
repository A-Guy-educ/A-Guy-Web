/**
 * Student self-enrollment for the /join page: lists schools with their
 * classes, adds a signed-in student to a class's `students` roster, and finds
 * the class course of a student coming back ("כבר הייתי כאן").
 *
 * Schools / classes are Admin-owned collections (A-Guy-Admin #696). Relations
 * are matched with `idCandidates` so both ObjectId and string storage work,
 * like every other relationship query in Web.
 *
 * @fileType service
 * @domain classroom
 * @pattern service
 * @ai-summary Lists joinable schools/classes, enrolls a student into a class (making its course theirs), and finds a returning student's class course
 */

import { ObjectId, type Document } from 'mongodb'

import { getContentDb, objectIdFromString, relationId } from '@/infra/db/content-db'
import { queryCourseSlugById } from '@/server/repos/queries/courses'
import { setCurrentCourse } from '@/server/services/user-course-selection'
import { idCandidates } from '@/server/web-api/progress'

import { saveStudentJoinProfile, type StudentJoinProfile } from './student-join-profile'
import { findTeacherNames } from './class-teacher-names'

const SCHOOLS_COLLECTION = 'schools'
const CLASSES_COLLECTION = 'classes'

const HEX24 = /^[a-f0-9]{24}$/i

export interface JoinableClass {
  id: string
  name: string
  /** The class's first teacher with a name, so students can tell parallel classes apart. */
  teacherName: string | null
}

export interface JoinableSchool {
  id: string
  name: string
  classes: JoinableClass[]
}

const docName = (doc: Document) => (typeof doc.name === 'string' ? doc.name : '')
const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'he')
const teacherIds = (doc: Document): string[] =>
  Array.isArray(doc.teachers)
    ? doc.teachers.map(relationId).filter((id): id is string => id !== null)
    : []

/** Schools that have at least one class with a course, each with its classes. */
export async function listJoinableSchools(): Promise<JoinableSchool[]> {
  const db = await getContentDb()
  const [schools, classes] = await Promise.all([
    db
      .collection(SCHOOLS_COLLECTION)
      .find({}, { projection: { name: 1 } })
      .toArray(),
    db
      .collection(CLASSES_COLLECTION)
      .find(
        { course: { $exists: true, $ne: null } },
        { projection: { name: 1, school: 1, teachers: 1 } },
      )
      .toArray(),
  ])
  const teacherNames = await findTeacherNames(classes.flatMap((c) => teacherIds(c)))

  return schools
    .map((school) => {
      const schoolId = String(school._id)
      return {
        id: schoolId,
        name: docName(school),
        classes: classes
          .filter((c) => relationId(c.school) === schoolId)
          .map((c) => ({
            id: String(c._id),
            name: docName(c),
            teacherName:
              teacherIds(c)
                .map((id) => teacherNames.get(id))
                .find(Boolean) ?? null,
          }))
          .sort(byName),
      }
    })
    .filter((school) => school.classes.length > 0)
    .sort(byName)
}

export type EnrollResult = { status: 'enrolled'; courseSlug: string } | { status: 'not_found' }

/**
 * Adds the user to the class roster (idempotent), saves the details they
 * typed on /join, makes the class's course their current one (so /home opens
 * it on any computer), and returns the class's course slug. `not_found` covers a
 * bad id, a missing class, and a class whose course is gone — the student has
 * nowhere to land in any of those, so nothing is written.
 */
export async function enrollStudentInClass(
  userId: string,
  classId: string,
  profile: StudentJoinProfile,
): Promise<EnrollResult> {
  if (!HEX24.test(classId)) return { status: 'not_found' }

  const db = await getContentDb()
  const classFilter = { _id: objectIdFromString(classId) } as Document
  const classDoc = await db
    .collection(CLASSES_COLLECTION)
    .findOne(classFilter, { projection: { course: 1 } })
  const courseId = classDoc ? relationId(classDoc.course) : null
  const courseSlug = courseId ? await queryCourseSlugById(courseId) : null
  if (!courseId || !courseSlug) return { status: 'not_found' }

  // $push guarded by $nin rather than $addToSet: the roster may hold the id as
  // a string or an ObjectId, and $addToSet only dedupes exact matches.
  await Promise.all([
    db
      .collection(CLASSES_COLLECTION)
      .updateOne({ ...classFilter, students: { $nin: idCandidates(userId) } }, {
        $push: { students: objectIdFromString(userId) },
      } as Document),
    saveStudentJoinProfile(userId, profile),
    ObjectId.isValid(courseId) ? setCurrentCourse(userId, new ObjectId(courseId)) : undefined,
  ])

  return { status: 'enrolled', courseSlug }
}

/**
 * The course of a class the user is a student in, or `null` when they are on
 * no roster (or none of their classes has a course left). /join's "כבר הייתי
 * כאן" sends a student found here straight to the course, and anyone else to
 * the form — an account that never joined a class doesn't get in unregistered.
 */
export async function findStudentClassCourseSlug(userId: string): Promise<string | null> {
  return (await findStudentClassCourse(userId))?.slug ?? null
}

/** Same lookup as `findStudentClassCourseSlug`, with the course id too. */
export async function findStudentClassCourse(
  userId: string,
): Promise<{ id: string; slug: string } | null> {
  const db = await getContentDb()
  const classes = await db
    .collection(CLASSES_COLLECTION)
    .find(
      { students: { $in: idCandidates(userId) }, course: { $exists: true, $ne: null } },
      { projection: { course: 1 } },
    )
    .toArray()

  for (const classDoc of classes) {
    const courseId = relationId(classDoc.course)
    const slug = courseId ? await queryCourseSlugById(courseId) : null
    if (courseId && slug) return { id: courseId, slug }
  }
  return null
}
