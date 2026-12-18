'use client'

import { useEffect, useRef } from 'react'

import {
  type GuestTestGroups,
  guestGroupProperties,
} from '@/infra/analytics/guest-group-properties'
import { SYSTEM_EVENTS, systemEventBus } from '@/infra/system-events'

interface GuestLessonTrackingOptions {
  lessonId: string
  /** The guest render's split-test groups; null when the server rendered for a signed-in student. */
  groups: GuestTestGroups | null
  /** Page 1 of the lesson PDF is shown (PDF-preview test). */
  hasPdfPreview: boolean
}

/**
 * Tags a guest's lesson page, once per lesson per page load: emits
 * `GUEST_LESSON_VIEWED` with the split-test groups, which the analytics
 * subscriber turns into Mixpanel super properties (every later event from this
 * page load carries them) and `guest_lesson_viewed` — so a session recording
 * can be found by group. Signed-in students get neither: the server only
 * passes `groups` when it rendered the guest page.
 *
 * Runs on mount, without waiting for the client's auth check, so the super
 * properties are in place before the preview's own events (which fire as soon
 * as page 1 is on screen).
 */
export function useGuestLessonTracking({
  lessonId,
  groups,
  hasPdfPreview,
}: GuestLessonTrackingOptions): void {
  const trackedLessonRef = useRef<string | null>(null)

  useEffect(() => {
    if (!groups || !lessonId || trackedLessonRef.current === lessonId) return
    trackedLessonRef.current = lessonId

    systemEventBus.emit(SYSTEM_EVENTS.GUEST_LESSON_VIEWED, {
      lesson_id: lessonId,
      ...guestGroupProperties(groups),
      has_pdf_preview: hasPdfPreview,
    })
  }, [lessonId, groups, hasPdfPreview])
}
