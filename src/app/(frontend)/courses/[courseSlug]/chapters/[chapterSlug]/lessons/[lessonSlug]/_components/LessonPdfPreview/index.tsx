'use client'

import { useMemo, useRef } from 'react'

import { trackOnboardingStep } from '@/client/utils/guest-session-beacon'
import type { PdfPreviewTapGesture } from '@/infra/analytics/pdf-preview-split'
import type { OnboardingTrigger } from '@/infra/analytics/guest-session-event-contract'
import { SYSTEM_EVENTS, systemEventBus } from '@/infra/system-events'
import type { Media } from '@/infra/types/content'
import type { LessonPdfPreview as LessonPdfPreviewFile } from '@/server/services/lesson-pdf-preview'
import { SignInOptions } from '@/ui/web/auth/SignInOptions'
import { Card, CardContent } from '@/ui/web/components/card'
import { PDFMedia } from '@/ui/web/media/PDFMedia'
import { useTranslations } from '@/ui/web/providers/I18n'

import { useSeenOnce } from './useSeenOnce'
import { useTapAttempt } from './useTapAttempt'

/**
 * Most of the card — its heading and the sign-in buttons — must be on screen:
 * on a phone its top edge already peeks in under page 1 on load.
 */
const CARD_SEEN_THRESHOLD = 0.75

interface LessonPdfPreviewProps {
  /** Page 1 of the lesson PDF, cut server-side. */
  preview: LessonPdfPreviewFile
  /** Where sign-in from the card returns: the lesson, started. */
  returnTo: string
  lessonId: string
}

/**
 * PDF-preview test, `page1` group: page 1 of the lesson's PDF in the lesson's
 * own viewer, and right under it a card to sign up for the rest. The viewer
 * takes no touches, so swiping over it scrolls the page (an iframe would
 * otherwise keep the swipe on iPhone); it is sized to show the whole page.
 *
 * Each step is recorded once per page load, on the guest session and (as a
 * `PDF_PREVIEW_STEP` system event) in Mixpanel: `pdfPreviewSeen` (the preview on screen), `pdfPreviewCardSeen` (the
 * card on screen), `pdfPreviewTapped` (a first try to use page 1 itself) and
 * `pdfPreviewSignupClicked` (Google or email picked in the card) — never
 * `signupPromptShown`, which stays "pressed Start and saw the sign-in".
 */
export function LessonPdfPreview({ preview, returnTo, lessonId }: LessonPdfPreviewProps) {
  const t = useTranslations('courses')
  const sectionRef = useRef<HTMLElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const trigger = useMemo<OnboardingTrigger>(() => ({ type: 'lesson', id: lessonId }), [lessonId])

  useSeenOnce(sectionRef, () => {
    trackOnboardingStep('pdfPreviewSeen', trigger)
    systemEventBus.emit(SYSTEM_EVENTS.PDF_PREVIEW_STEP, { lesson_id: lessonId, step: 'seen' })
  })
  useSeenOnce(
    cardRef,
    () => {
      trackOnboardingStep('pdfPreviewCardSeen', trigger)
      systemEventBus.emit(SYSTEM_EVENTS.PDF_PREVIEW_STEP, {
        lesson_id: lessonId,
        step: 'card_seen',
      })
    },
    CARD_SEEN_THRESHOLD,
  )
  useTapAttempt(pageRef, (gesture: PdfPreviewTapGesture) => {
    trackOnboardingStep('pdfPreviewTapped', trigger)
    systemEventBus.emit(SYSTEM_EVENTS.PDF_PREVIEW_STEP, {
      lesson_id: lessonId,
      step: 'tapped',
      gesture,
    })
  })
  const signUpClicked = () => {
    trackOnboardingStep('pdfPreviewSignupClicked', trigger)
    systemEventBus.emit(SYSTEM_EVENTS.PDF_PREVIEW_STEP, {
      lesson_id: lessonId,
      step: 'signup_clicked',
    })
  }

  const resource = useMemo<Media>(
    () => ({ id: 'lesson-pdf-preview', url: preview.url, mimeType: 'application/pdf' }),
    [preview.url],
  )
  const morePages = preview.totalPages - 1
  const morePagesText =
    morePages === 1
      ? t('lessonPdfPreviewOneMorePage')
      : t('lessonPdfPreviewMorePages').replace('{{count}}', String(morePages))

  return (
    <section
      ref={sectionRef}
      aria-label={t('lessonPdfPreviewLabel')}
      data-testid="lesson-pdf-preview"
      className="mx-auto flex w-full max-w-xl flex-col gap-content-gap-sm"
    >
      {/* Takes the events the viewer itself ignores, only to notice a try to use page 1. */}
      <div ref={pageRef} data-testid="lesson-pdf-preview-page">
        <div className="pointer-events-none aspect-[7/10] w-full select-none overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <PDFMedia resource={resource} preview className="h-full" />
        </div>
      </div>
      <Card ref={cardRef} className="w-full">
        <CardContent className="flex flex-col items-center gap-content-gap-sm p-card-padding pt-card-padding text-center">
          <p className="text-heading-lg text-foreground">{morePagesText}</p>
          <p className="text-body-md text-muted-foreground">{t('lessonPdfPreviewSignUp')}</p>
          <SignInOptions
            returnTo={returnTo}
            onboardingTrigger={trigger}
            onChoose={signUpClicked}
            className="max-w-sm"
          />
        </CardContent>
      </Card>
    </section>
  )
}
