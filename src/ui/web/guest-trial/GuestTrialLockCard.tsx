'use client'

import { useEffect } from 'react'

import { trackOnboardingStep } from '@/client/utils/guest-session-beacon'
import { cn } from '@/infra/utils/ui'
import { SignInOptions } from '@/ui/web/auth/SignInOptions'
import { useTranslations } from '@/ui/web/providers/I18n'

import { useGuestTrial } from './GuestTrialContext'

/**
 * Takes the place of exercise 2 onwards in a guest trial, in every lesson
 * view. Same content as the lesson's Start sign-in popup, inline instead of
 * a dialog, and recorded on the guest funnel the same way.
 */
export function GuestTrialLockCard({ className }: { className?: string }) {
  const t = useTranslations('courses')
  const trial = useGuestTrial()
  const lessonId = trial?.lessonId

  useEffect(() => {
    if (lessonId) trackOnboardingStep('signupPromptShown', { type: 'lesson', id: lessonId })
  }, [lessonId])

  if (!trial) return null

  return (
    <div
      className={cn(
        'mx-auto flex w-full max-w-md flex-col gap-content-gap rounded-2xl border border-border bg-card p-card-padding-lg text-center shadow-elevation-1',
        className,
      )}
    >
      <div className="space-y-2">
        <h2 className="text-heading-xl font-semibold text-foreground">
          {t('guestTrialLockTitle')}
        </h2>
        <p className="text-body-sm text-muted-foreground">{t('guestTrialLockDescription')}</p>
      </div>
      <SignInOptions
        returnTo={trial.signInReturnTo}
        onboardingTrigger={{ type: 'lesson', id: trial.lessonId }}
        google={{ className: 'min-h-[44px] w-full' }}
      />
    </div>
  )
}
