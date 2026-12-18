'use client'

import { ChevronLeft } from 'lucide-react'

import { trackOnboardingStep } from '@/client/utils/guest-session-beacon'
import type { OnboardingTrigger } from '@/infra/analytics/guest-session-event-contract'
import { cn } from '@/infra/utils/ui'
import { GoogleLoginButton } from '@/ui/web/auth/GoogleLoginButton'
import { Button } from '@/ui/web/components/button'
import { useTranslations } from '@/ui/web/providers/I18n'

export interface LessonLandingStartProps {
  primaryLabel: string
  onStart: () => void
  /**
   * Start-button test, `signin` group, while email sign-in is on: Start reads
   * "Start · quick sign-in with email" and opens the sign-in popup (onStart).
   */
  emailSignInStart?: boolean
  /**
   * Start-button test, `signin` group, while email sign-in is off: Start is a
   * Google sign-in link instead of the button. Clicking it is the lesson's
   * sign-up prompt, so it records `signupPromptShown` (with `trigger`) before
   * `googleClicked`.
   */
  googleSignInStart?: { returnTo: string; trigger?: OnboardingTrigger } | null
}

const SIGN_IN_START = 'min-h-11 rounded-md px-4 py-1.5 text-center sm:min-w-56 sm:px-8'

/** "Start · <sign-in>": one line from sm up; on phones the sign-in part takes its own line. */
function SignInStartLabel({ start, signIn }: { start: string; signIn: string }) {
  return (
    <span>
      {start}
      <span className="hidden sm:inline"> · </span>
      <br className="sm:hidden" />
      {signIn}
    </span>
  )
}

/** The lesson landing's Start, in whichever form the start-button test gives it. */
export function LessonLandingStart({
  primaryLabel,
  onStart,
  emailSignInStart = false,
  googleSignInStart,
}: LessonLandingStartProps) {
  const t = useTranslations('courses')

  if (emailSignInStart) {
    return (
      <Button onClick={onStart} size="lg" className={cn('h-auto', SIGN_IN_START)}>
        <SignInStartLabel
          start={t('lessonStartWithGoogle')}
          signIn={t('lessonStartWithEmailSignIn')}
        />
      </Button>
    )
  }

  if (googleSignInStart) {
    return (
      <GoogleLoginButton
        returnTo={googleSignInStart.returnTo}
        trackAsOnboarding
        onClick={() => trackOnboardingStep('signupPromptShown', googleSignInStart.trigger)}
        label={
          <SignInStartLabel
            start={t('lessonStartWithGoogle')}
            signIn={t('lessonStartWithGoogleSignIn')}
          />
        }
        variant="primary"
        className={SIGN_IN_START}
      />
    )
  }

  return (
    <Button onClick={onStart} size="lg" className="sm:min-w-56">
      {primaryLabel}
      <ChevronLeft className="ms-2 h-5 w-5 rtl:rotate-0 ltr:rotate-180" />
    </Button>
  )
}
