'use client'

import { useEffect, useRef } from 'react'

import { analytics, PRODUCT_EVENTS } from '@/infra/analytics'
import {
  type GuestTestGroups,
  guestGroupProperties,
} from '@/infra/analytics/guest-group-properties'

interface GuestLessonTrackingOptions {
  lessonId: string
  /** The guest render's split-test groups; null when the server rendered for a signed-in student. */
  groups: GuestTestGroups | null
  /** Page 1 of the lesson PDF is shown (PDF-preview test). */
  hasPdfPreview: boolean
}

/**
 * Tags a guest's lesson page in Mixpanel, once per lesson per page load: the
 * split-test groups as super properties (every later event from this page
 * load carries them), and `guest_lesson_viewed` — so a session recording can be
 * found by group. Signed-in students get neither: the server only passes
 * `groups` when it rendered the guest page.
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

    const groupProperties = guestGroupProperties(groups)
    if (Object.keys(groupProperties).length > 0) analytics.register({ ...groupProperties })
    analytics.track(PRODUCT_EVENTS.GUEST_LESSON_VIEWED, {
      lesson_id: lessonId,
      ...groupProperties,
      has_pdf_preview: hasPdfPreview,
    })
  }, [lessonId, groups, hasPdfPreview])
}
