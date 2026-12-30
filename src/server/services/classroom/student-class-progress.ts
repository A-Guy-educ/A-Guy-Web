/**
 * A school student's own progress in their class ("הכיתה החדשה" on /stats):
 * the class course's lessons they started, read from the same data and rules
 * as the teacher dashboard so both show the student one set of numbers.
 *
 * @fileType service
 * @domain classroom
 * @pattern service
 * @ai-summary Loads the student's class course progress (lessons started, completion, independence, score) via the teacher dashboard loaders; null for a student on no class
 */

import { getContentDb, relationId } from '@/infra/db/content-db'
import { queryChaptersByCourse } from '@/server/repos/queries/chapters'
import { queryCourseSlugById } from '@/server/repos/queries/courses'
import { queryLessonsByCourse } from '@/server/repos/queries/lessons'
import { findLessonChatPercents } from '@/server/services/learning-state'
import { idCandidates } from '@/server/web-api/progress'

import {
  buildClassProgress,
  type ProgressDocInput,
} from '../teacher-dashboard/class-progress-shape'
import { relationIds } from '../teacher-dashboard/teacher-class-access'
import {
  loadAttempts,
  loadLessonQuestions,
  loadProgressDocs,
} from '../teacher-dashboard/teacher-classes'
import { toStudentClassLessons, type StudentClassProgress } from './student-class-progress-shape'

const CLASSES_COLLECTION = 'classes'

/** The first class the user is a student in whose course still exists. */
async function findStudentClass(userId: string): Promise<{
  name: string
  courseId: string
  courseSlug: string
  hiddenLessonIds: string[]
} | null> {
  const db = await getContentDb()
  const classes = await db
    .collection(CLASSES_COLLECTION)
    .find(
      { students: { $in: idCandidates(userId) }, course: { $exists: true, $ne: null } },
      { projection: { name: 1, course: 1, hiddenLessons: 1 } },
    )
    .toArray()

  for (const classDoc of classes) {
    const courseId = relationId(classDoc.course)
    const courseSlug = courseId ? await queryCourseSlugById(courseId) : null
    if (courseId && courseSlug) {
      return {
        name: typeof classDoc.name === 'string' ? classDoc.name : '',
        courseId,
        courseSlug,
        hiddenLessonIds: relationIds(classDoc.hiddenLessons),
      }
    }
  }
  return null
}

/** Lesson id → its page, for the lessons whose chapter and slug are known. */
async function loadLessonHrefs(courseId: string, courseSlug: string): Promise<Map<string, string>> {
  const [chapters, lessons] = await Promise.all([
    queryChaptersByCourse({ courseId }),
    queryLessonsByCourse({ courseId }),
  ])
  const chapterSlugs = new Map(chapters.map((chapter) => [chapter.id, chapter.slug]))
  return new Map(
    lessons.flatMap((lesson) => {
      const chapterId = relationId(lesson.chapter)
      const chapterSlug = chapterId ? chapterSlugs.get(chapterId) : null
      return chapterSlug && lesson.slug
        ? [[lesson.id, `/courses/${courseSlug}/chapters/${chapterSlug}/lessons/${lesson.slug}`]]
        : []
    }),
  )
}

/** When the student last opened each lesson, across their progress buckets. */
function lastOpenedByLesson(docs: ProgressDocInput[]): Map<string, string> {
  const opened = new Map<string, string>()
  for (const record of docs.flatMap((doc) => doc.progressRecords ?? [])) {
    if (record.recordType !== 'lesson' || !record.recordId || !record.lastAccessedAt) continue
    const previous = opened.get(record.recordId) ?? ''
    if (record.lastAccessedAt > previous) opened.set(record.recordId, record.lastAccessedAt)
  }
  return opened
}

/** Null for anyone who is not a student on a class with a course. */
export async function getStudentClassProgress(
  userId: string,
): Promise<StudentClassProgress | null> {
  const studentClass = await findStudentClass(userId)
  if (!studentClass) return null
  const { courseId, courseSlug } = studentClass

  const [{ chapters, lessons }, hrefs, progressDocs] = await Promise.all([
    loadLessonQuestions(courseId),
    loadLessonHrefs(courseId, courseSlug),
    loadProgressDocs([userId]),
  ])
  const lessonIds = lessons.map((lesson) => lesson.id)
  const [attempts, chatPercents] = await Promise.all([
    loadAttempts([userId], lessonIds),
    findLessonChatPercents(userId, lessonIds),
  ])

  const progress = buildClassProgress({
    classId: '',
    className: studentClass.name,
    lessons,
    chapters,
    students: [{ id: userId, name: '' }],
    progressDocs,
    attempts,
  })

  return {
    className: studentClass.name,
    courseSlug,
    lessons: toStudentClassLessons({
      lessons: progress.lessons,
      progress: progress.students[0]?.lessons ?? {},
      hiddenLessonIds: studentClass.hiddenLessonIds,
      hrefs,
      chatPercents,
      lastOpenedAt: lastOpenedByLesson(progressDocs),
    }),
  }
}
