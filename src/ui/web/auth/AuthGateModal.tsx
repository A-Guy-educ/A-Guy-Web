'use client'

import Link from 'next/link'

import { SYSTEM_EVENTS, systemEventBus } from '@/infra/system-events'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/ui/web/components/dialog'
import type { OnboardingTrigger } from '@/infra/analytics/guest-session-event-contract'
import { SignInOptions } from '@/ui/web/auth/SignInOptions'
import { useTranslations } from '@/ui/web/providers/I18n'

interface AuthGateModalProps {
  isOpen: boolean
  title: string
  description: string
  returnTo: string
  /** The gate's `signupPromptShown` trigger, reused for `emailChosen`. */
  onboardingTrigger?: OnboardingTrigger
}

export function AuthGateModal({
  isOpen,
  title,
  description,
  returnTo,
  onboardingTrigger,
}: AuthGateModalProps) {
  const t = useTranslations('accessControl')

  const handleBrowseCoursesClick = () => {
    systemEventBus.emit(SYSTEM_EVENTS.REGISTRATION_POPUP_ACTION, {
      outcome: 'Did Not Register',
      page_path: returnTo,
    })
  }

  return (
    <Dialog open={isOpen}>
      <DialogContent allowDismiss={false} className="sm:max-w-md">
        <DialogHeader className="text-center sm:text-center">
          <DialogTitle className="text-heading-xl">{title}</DialogTitle>
          <DialogDescription className="mt-2">{description}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex flex-col items-center gap-3">
          <SignInOptions
            returnTo={returnTo}
            onboardingTrigger={onboardingTrigger}
            google={{ className: 'w-full' }}
          />
          <Link
            href="/courses"
            onClick={handleBrowseCoursesClick}
            className="text-body-sm text-muted-foreground underline hover:text-foreground transition-all duration-normal"
          >
            {t('browseCourses')}
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  )
}
