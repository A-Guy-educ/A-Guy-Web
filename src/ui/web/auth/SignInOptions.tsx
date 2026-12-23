'use client'

import { useCurrentUser } from '@/client/hooks/useCurrentUser'
import { trackOnboardingStep } from '@/client/utils/guest-session-beacon'
import type { OnboardingTrigger } from '@/infra/analytics/guest-session-event-contract'
import { cn } from '@/infra/utils/ui'
import { EmailLoginForm } from '@/ui/web/auth/EmailLoginForm'
import { GoogleLoginButton } from '@/ui/web/auth/GoogleLoginButton'
import { useEmailLoginEnabled } from '@/ui/web/providers/EmailLoginProvider'

/** The /login page's sign-in buttons: full width, tall, same size for Google and email. */
const SIGN_IN_BUTTON = 'h-14 w-full rounded-xl text-body-md font-semibold'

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
 * The sign-in block for every place a visitor can sign up, laid out like
 * /login: the Google button, and under it the same-size "המשך עם מייל" button,
 * which opens the email-code sign-in in place. Both land on `returnTo`,
 * exactly where Google would have sent the visitor. A code sent in the last
 * few minutes reopens the email form on its code step (EmailLoginForm).
 */
export function SignInOptions({
  returnTo,
  onboardingTrigger,
  onChoose,
  googleLabel,
  allowEmail = true,
  emailWhenSignedIn = false,
  className,
}: {
  returnTo: string
  /** Recorded with `emailChosen` — the trigger this place uses for `signupPromptShown`. */
  onboardingTrigger?: OnboardingTrigger
  /** Runs when the visitor picks either option, before the option's own tracking. */
  onChoose?: () => void
  /** Replaces "המשך עם Google"; the Google button always records `googleClicked`. */
  googleLabel?: React.ReactNode
  /** False leaves out the email button, for a page that already shows another email form. */
  allowEmail?: boolean
  /**
   * Offer email to a signed-in visitor too, where the account in the browser
   * may not be theirs (the school pages: school computers are shared).
   */
  emailWhenSignedIn?: boolean
  className?: string
}) {
  const emailLoginEnabled = useEmailLoginEnabled()
  const { user } = useCurrentUser()
  const showEmail =
    allowEmail &&
    showsEmailSignIn({ emailLoginEnabled, signedIn: Boolean(user) && !emailWhenSignedIn })

  const chooseEmail = () => {
    onChoose?.()
    trackOnboardingStep('emailChosen', onboardingTrigger)
  }

  return (
    <div className={cn('flex w-full flex-col items-stretch gap-content-gap-xs', className)}>
      <GoogleLoginButton
        returnTo={returnTo}
        trackAsOnboarding
        onClick={onChoose}
        className={SIGN_IN_BUTTON}
        label={googleLabel}
      />
      {showEmail && (
        <EmailLoginForm returnTo={returnTo} className={SIGN_IN_BUTTON} onOpen={chooseEmail} />
      )}
    </div>
  )
}
