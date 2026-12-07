/**
 * The chapter a student says their class is on, per course ("אנחנו בנושא אחר
 * בכיתה" on the course page). The course page recommends from it until the
 * student opens a lesson after choosing. SSR-safe.
 *
 * Per student (wiped when someone else signs in, see USER_SCOPED_KEY_PREFIXES)
 * and kept on this computer only for now.
 */

export const CLASS_CHAPTER_PREFIX = 'a-guy:class-chapter:'

export interface ClassChapterChoice {
  chapterSlug: string
  /** ISO time of the choice: lessons opened after it take over again. */
  setAt: string
}

export const getClassChapter = (courseId: string): ClassChapterChoice | null => {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(`${CLASS_CHAPTER_PREFIX}${courseId}`)
    if (!raw) return null
    const data = JSON.parse(raw) as Partial<ClassChapterChoice>
    return typeof data.chapterSlug === 'string' && typeof data.setAt === 'string'
      ? { chapterSlug: data.chapterSlug, setAt: data.setAt }
      : null
  } catch {
    return null
  }
}

export const setClassChapter = (courseId: string, chapterSlug: string): ClassChapterChoice => {
  const choice = { chapterSlug, setAt: new Date().toISOString() }
  if (typeof window === 'undefined') return choice
  try {
    localStorage.setItem(`${CLASS_CHAPTER_PREFIX}${courseId}`, JSON.stringify(choice))
  } catch {
    // Storage full or unavailable: the choice holds for this visit only
  }
  return choice
}
