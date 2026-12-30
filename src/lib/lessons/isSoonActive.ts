import type { Lesson } from '@/infra/types/content'

/**
 * Whether the lesson is still marked "coming soon". Mirrors ContentStatusBadge:
 * an expired 'soon' window falls back to normal availability, otherwise students
 * would be blocked forever from content that admin flagged pre-launch.
 */
export function isSoonActive(
  lesson: Pick<Lesson, 'contentStatus' | 'contentStatusExpiresAt'>,
): boolean {
  if (lesson.contentStatus !== 'soon') return false
  if (lesson.contentStatusExpiresAt) {
    const expiry = new Date(lesson.contentStatusExpiresAt)
    if (!Number.isNaN(expiry.getTime()) && expiry < new Date()) return false
  }
  return true
}
