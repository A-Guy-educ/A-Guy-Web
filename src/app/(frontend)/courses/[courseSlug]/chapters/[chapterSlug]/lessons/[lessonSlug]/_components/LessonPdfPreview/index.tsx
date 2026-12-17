'use client'

import { useMemo, useRef } from 'react'

import { trackOnboardingStep } from '@/client/utils/guest-session-beacon'
import type { OnboardingTrigger } from '@/infra/analytics/guest-session-event-contract'
import type { Media } from '@/infra/types/content'
import type { LessonPdfPreview as LessonPdfPreviewFile } from '@/server/services/lesson-pdf-preview'
import { SignInOptions } from '@/ui/web/auth/SignInOptions'
import { Card, CardContent } from '@/ui/web/components/card'
import { PDFMedia } from '@/ui/web/media/PDFMedia'
import { useTranslations } from '@/ui/web/providers/I18n'

import { useSeenOnce } from './useSeenOnce'

interface LessonPdfPreviewProps {
  /** Page 1 of the lesson PDF, cut server-side. */
  preview: LessonPdfPreviewFile
  /** Where sign-in from the card returns: the lesson, started. */
  returnTo: string
  trigger?: OnboardingTrigger
}

/**
 * PDF-preview test, `page1` group: page 1 of the lesson's PDF in the lesson's
 * own viewer, and right under it a card to sign up for the rest. The viewer
 * takes no touches, so swiping over it scrolls the page (an iframe would
 * otherwise keep the swipe on iPhone); it is sized to show the whole page.
 *
 * Records `pdfPreviewSeen` once the preview is on screen, and
 * `pdfPreviewSignupClicked` when Google or email is picked in the card —
 * never `signupPromptShown`, which stays "pressed Start and saw the sign-in".
 */
export function LessonPdfPreview({ preview, returnTo, trigger }: LessonPdfPreviewProps) {
  const t = useTranslations('courses')
  const sectionRef = useRef<HTMLElement>(null)
  useSeenOnce(sectionRef, () => trackOnboardingStep('pdfPreviewSeen', trigger))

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
      className="mx-auto flex w-full max-w-xl flex-col gap-content-gap-sm md:max-w-4xl md:flex-row md:items-center md:gap-content-gap-lg"
    >
      <div className="pointer-events-none aspect-[7/10] w-full shrink-0 select-none overflow-hidden rounded-2xl border border-border bg-card shadow-card md:w-96">
        <PDFMedia resource={resource} preview className="h-full" />
      </div>
      <Card className="w-full md:flex-1">
        <CardContent className="flex flex-col items-center gap-content-gap-sm p-card-padding pt-card-padding text-center">
          <p className="text-heading-lg text-foreground">{morePagesText}</p>
          <p className="text-body-md text-muted-foreground">{t('lessonPdfPreviewSignUp')}</p>
          <SignInOptions
            returnTo={returnTo}
            onboardingTrigger={trigger}
            onChoose={() => trackOnboardingStep('pdfPreviewSignupClicked', trigger)}
            className="max-w-sm"
          />
        </CardContent>
      </Card>
    </section>
  )
}
