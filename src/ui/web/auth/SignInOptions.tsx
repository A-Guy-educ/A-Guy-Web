'use client'

import { useEffect, useState } from 'react'

import { useCurrentUser } from '@/client/hooks/useCurrentUser'
import { readPendingEmailCode } from '@/client/state/localStorage/pendingEmailCode'
import { trackOnboardingStep } from '@/client/utils/guest-session-beacon'
import type { OnboardingTrigger } from '@/infra/analytics/guest-session-event-contract'
import { cn } from '@/infra/utils/ui'
import { EmailLoginForm } from '@/ui/web/auth/EmailLoginForm'
import { GoogleLoginButton, type GoogleLoginButtonProps } from '@/ui/web/auth/GoogleLoginButton'
import { useEmailLoginEnabled } from '@/ui/web/providers/EmailLoginProvider'
import { useTranslations } from '@/ui/web/providers/I18n'

/** Email sign-in is offered whenever it's switched on and nobody is signed in yet. */
export function showsEmailSignIn({
  emailLoginEnabled,
  signedIn,
}: {
  emailLoginEnabled: boolean
  signedIn: boolean
}): boolean {
  return emailLoginEnabled && !signedIn
}

/**
 * The sign-in block for every place a visitor can sign up: the Google button,
 * and under it "או עם קוד למייל", which opens the email-code sign-in in place.
 * Both land on `returnTo`, exactly where Google would have sent the visitor.
 *
 * A code sent in the last few minutes opens the email form on its code step
 * when the block mounts: on a phone the student leaves for the mail app and
 * may come back to a reloaded tab.
 */
export function SignInOptions({
  returnTo,
  onboardingTrigger,
  onChoose,
  google,
  className,
}: {
  returnTo: string
  /** Recorded with `emailChosen` — the trigger this place uses for `signupPromptShown`. */
  onboardingTrigger?: OnboardingTrigger
  /** Runs when the visitor picks either option, before the option's own tracking. */
  onChoose?: () => void
  /** Look of the Google button; it always records `googleClicked`. */
  google?: Pick<GoogleLoginButtonProps, 'className' | 'label' | 'variant'>
  className?: string
}) {
  const t = useTranslations('auth.emailLogin')
  const emailLoginEnabled = useEmailLoginEnabled()
  const { user } = useCurrentUser()
  const [emailOpen, setEmailOpen] = useState(false)
  const showEmail = showsEmailSignIn({ emailLoginEnabled, signedIn: Boolean(user) })

  // After mount: the server render can't see storage.
  useEffect(() => {
    if (readPendingEmailCode()) setEmailOpen(true)
  }, [])

  const chooseEmail = () => {
    onChoose?.()
    trackOnboardingStep('emailChosen', onboardingTrigger)
    setEmailOpen(true)
  }

  return (
    <div className={cn('flex w-full flex-col items-stretch gap-content-gap-xs', className)}>
      <GoogleLoginButton
        returnTo={returnTo}
        trackAsOnboarding
        onClick={onChoose}
        className={google?.className}
        label={google?.label}
        variant={google?.variant}
      />
      {showEmail &&
        (emailOpen ? (
          <div className="pt-2 text-start">
            <EmailLoginForm returnTo={returnTo} initialStep="email" />
          </div>
        ) : (
          <button
            type="button"
            onClick={chooseEmail}
            className="inline-flex min-h-11 items-center self-center px-2 text-body-sm text-muted-foreground underline underline-offset-4 transition-colors duration-fast hover:text-foreground"
          >
            {t('orWithEmailCode')}
          </button>
        ))}
    </div>
  )
}
