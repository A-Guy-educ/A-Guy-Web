'use client'

import { useEffect, useState } from 'react'

import { EmailLoginForm } from '@/app/(frontend)/login/EmailLoginForm'
import { readPendingEmailCode } from '@/client/state/localStorage/pendingEmailCode'
import { trackOnboardingStep } from '@/client/utils/guest-session-beacon'
import type { OnboardingTrigger } from '@/infra/analytics/guest-session-event-contract'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/ui/web/components/dialog'
import { useTranslations } from '@/ui/web/providers/I18n'

/**
 * Email-option test, `email` group: "or with an email code" under the Google
 * Start, opening the email-code sign-in in a dialog on the lesson itself.
 * A code sent in the last few minutes reopens the dialog on load (the form
 * resumes on the code step): the student may come back from the mail app to
 * a reloaded tab.
 */
export function LessonEmailCodeOption({
  returnTo,
  trigger,
}: {
  /** The Google Start's returnTo, so both groups land in the same place. */
  returnTo: string
  trigger?: OnboardingTrigger
}) {
  const t = useTranslations('auth.emailLogin')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (readPendingEmailCode()) setOpen(true)
  }, [])

  const choose = () => {
    // Same as a Google Start click: the click is the lesson's sign-up prompt.
    trackOnboardingStep('signupPromptShown', trigger)
    trackOnboardingStep('emailChosen', trigger)
    setOpen(true)
  }

  return (
    <>
      <div className="-mt-3 flex justify-center sm:justify-start">
        <button
          type="button"
          onClick={choose}
          className="inline-flex min-h-11 items-center px-2 text-body-sm text-muted-foreground underline underline-offset-4 transition-colors duration-fast hover:text-foreground"
        >
          {t('orWithEmailCode')}
        </button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent allowDismiss={true} className="sm:max-w-md">
          <DialogHeader className="text-center sm:text-center">
            <DialogTitle className="text-heading-lg">{t('dialogTitle')}</DialogTitle>
            <DialogDescription className="mt-2">{t('dialogDescription')}</DialogDescription>
          </DialogHeader>
          <EmailLoginForm returnTo={returnTo} initialStep="email" />
        </DialogContent>
      </Dialog>
    </>
  )
}
