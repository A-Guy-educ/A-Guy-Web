/**
 * Orders a course's lessons and numbers its chapters the way the student course
 * page does, so a teacher's lesson and chapter numbers match what the class sees.
 *
 * @fileType service
 * @domain teacher-dashboard
 * @pattern ordering
 * @ai-summary Course-page order for teacher dashboard lessons (chapter order, then lesson order) with 1-based chapter numbers
 */

export interface CourseChapter {
  id: string
  title: string
  /** 1-based, counting every chapter of the course — the number the course page shows. */
  number: number
}

interface Ordered {
  order?: number | null
}

const byOrder = (a: Ordered, b: Ordered) => (a.order ?? Infinity) - (b.order ?? Infinity)

/**
 * Mirrors the course page roadmap (computeLessonGroups): chapters by `order` with
 * unordered ones last, then each chapter's lessons by `order`. Only chapters that
 * hold one of `lessons` are returned, but they keep their course-wide number.
 * A lesson whose chapter isn't in `chapters` is kept, last and with no chapter.
 */
export function orderLessonsByCourse<T extends Ordered & { chapterId: string | null }>(
  chapters: ReadonlyArray<Ordered & { id: string; title?: string | null }>,
  lessons: readonly T[],
): { chapters: CourseChapter[]; lessons: T[] } {
  const sorted = [...chapters].sort(byOrder)
  const ordered = sorted.flatMap((chapter) =>
    lessons.filter((lesson) => lesson.chapterId === chapter.id).sort(byOrder),
  )
  const used = new Set(ordered.map((lesson) => lesson.chapterId))
  const ungrouped = lessons
    .filter((lesson) => !used.has(lesson.chapterId))
    .sort(byOrder)
    .map((lesson) => ({ ...lesson, chapterId: null }))
  return {
    chapters: sorted
      .map((chapter, i) => ({ id: chapter.id, title: chapter.title ?? '', number: i + 1 }))
      .filter((chapter) => used.has(chapter.id)),
    lessons: [...ordered, ...ungrouped],
  }
}
