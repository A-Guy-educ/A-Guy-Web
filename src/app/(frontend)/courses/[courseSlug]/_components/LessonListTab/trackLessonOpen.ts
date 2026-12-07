/**
 * Records a lesson being opened from the course page: the open time for the
 * lesson-load timing, and the LESSON_OPEN_ATTEMPTED event.
 *
 * @fileType utility
 * @domain frontend
 */
import { storeLessonOpenTimestamp } from '@/infra/analytics/utils/lesson-load-timing'
import { SYSTEM_EVENTS, systemEventBus } from '@/infra/system-events'
import type { Lesson } from '@/infra/types/content'

export function trackLessonOpen(lesson: Lesson, courseSlug: string): void {
  storeLessonOpenTimestamp(lesson.id)
  systemEventBus.emit(SYSTEM_EVENTS.LESSON_OPEN_ATTEMPTED, {
    lesson_id: lesson.id,
    content_type: (lesson.contentFiles?.length ?? 0) > 0 ? 'pdf' : 'exercises',
    platform: 'web',
    course_id: courseSlug,
  })
}
