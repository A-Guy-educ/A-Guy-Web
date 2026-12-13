'use client'

import { useEffect, useRef } from 'react'
import { useAccessGate } from '@/client/hooks/useAccessGate'
import { trackOnboardingStep } from '@/client/utils/guest-session-beacon'
import type { OnboardingTrigger } from '@/infra/analytics/guest-session-event-contract'
import { SYSTEM_EVENTS, systemEventBus } from '@/infra/system-events'
import type { AccessType } from '@/server/constants/access-types'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/ui/web/components/dialog'
import { Button } from '@/ui/web/components/button'
import { SignInOptions } from '@/ui/web/auth/SignInOptions'
import { useTranslations } from '@/ui/web/providers/I18n'
import { usePathname } from 'next/navigation'

import { AuthGateModal } from './AuthGateModal'

interface AccessGateProviderProps {
  accessType: AccessType | string
  courseSlug: string
  /** Total gated delay before lock-out (ms). Read from admin config server-side. */
  gatedDelayMs?: number
  /** Warning duration before lock-out (ms). Read from admin config server-side. */
  gatedWarningMs?: number
  /** Server-determined: user lacks entitlement for paid content */
  requiresEntitlement?: boolean
  /** Server-determined: whether user is logged in */
  isAuthenticated?: boolean
  /**
   * When true, anonymous visitors can see the children without a mandatory /
   * gated modal blocking them (good for SEO-indexable preview pages like the
   * lesson intro — the real sign-in prompt kicks in at the Start button).
   * Paid-content gating is unaffected: paid courses still render whatever the
   * server returned (usually an empty shell).
   */
  allowAnonymousPreview?: boolean
  /**
   * Content that put the sign-up prompt in front of the visitor. Recorded on
   * the guest-session doc so the dashboard can tie landings to onboarding.
   */
  onboardingTrigger?: OnboardingTrigger
  children: React.ReactNode
}

export function AccessGateProvider({
  accessType,
  courseSlug,
  gatedDelayMs,
  gatedWarningMs,
  requiresEntitlement,
  isAuthenticated,
  allowAnonymousPreview = false,
  onboardingTrigger,
  children,
}: AccessGateProviderProps) {
  const t = useTranslations('accessControl')
  const pathname = usePathname()
  const {
    showMandatoryModal: showMandatoryModalRaw,
    showGatedModal: showGatedModalRaw,
    showWarningModal: showWarningModalRaw,
    warningSecondsLeft,
    dismissWarning,
  } = useAccessGate({ accessType, courseSlug, gatedDelayMs, gatedWarningMs })

  // When the caller opts into anonymous preview (e.g. public lesson intro),
  // suppress the mandatory / gated / warning modals so the page is actually
  // viewable without logging in. Paid gating still fires because it reflects a
  // server-side entitlement check, not an anonymous-visit heuristic.
  const showMandatoryModal = allowAnonymousPreview ? false : showMandatoryModalRaw
  const showGatedModal = allowAnonymousPreview ? false : showGatedModalRaw
  const showWarningModal = allowAnonymousPreview ? false : showWarningModalRaw

  const showPaidModal = accessType === 'paid' && requiresEntitlement === true
  const isBlocked = showMandatoryModal || showGatedModal || showPaidModal

  // Track which modal type is currently shown (fire once per modal appearance)
  const hasFiredRef = useRef<string | null>(null)

  useEffect(() => {
    const triggerType = showPaidModal
      ? 'paid'
      : showMandatoryModal
        ? 'mandatory'
        : showGatedModal
          ? 'gated'
          : showWarningModal
            ? 'warning'
            : null

    if (triggerType && hasFiredRef.current !== triggerType) {
      hasFiredRef.current = triggerType
      systemEventBus.emit(SYSTEM_EVENTS.LOGIN_MODAL_SHOWN, {
        trigger_type: triggerType,
        course_slug: courseSlug,
        current_page: pathname,
      })

      // Fire registration popup shown for anonymous users only (not paid modal which is for authenticated users)
      if (triggerType !== 'paid') {
        systemEventBus.emit(SYSTEM_EVENTS.REGISTRATION_POPUP_SHOWN, {
          page_path: pathname,
          trigger_type: triggerType,
          course_slug: courseSlug,
        })
      }

      // Guest funnel: any modal offering Google sign-up to an anonymous visitor.
      if (triggerType !== 'paid' || !isAuthenticated) {
        trackOnboardingStep('signupPromptShown', onboardingTrigger)
      }
    }

    // Reset when all modals close so it fires again on next appearance
    if (!triggerType) {
      hasFiredRef.current = null
    }
  }, [
    showPaidModal,
    showMandatoryModal,
    showGatedModal,
    showWarningModal,
    courseSlug,
    pathname,
    isAuthenticated,
    onboardingTrigger,
  ])

  return (
    <>
      {/* Dismissible warning modal - user can close and keep browsing */}
      <Dialog
        open={showWarningModal}
        onOpenChange={(open) => {
          if (!open) {
            systemEventBus.emit(SYSTEM_EVENTS.REGISTRATION_POPUP_ACTION, {
              outcome: 'Did Not Register',
              page_path: pathname,
            })
            dismissWarning()
          }
        }}
      >
        <DialogContent allowDismiss={true} className="sm:max-w-md">
          <DialogHeader className="text-center sm:text-center">
            <DialogTitle className="text-heading-xl">{t('gatedWarningTitle')}</DialogTitle>
            <DialogDescription className="mt-2">
              {t('warningCountdown').replace('{{seconds}}', String(warningSecondsLeft))}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex justify-center">
            <SignInOptions
              returnTo={pathname}
              onboardingTrigger={onboardingTrigger}
              google={{ className: 'w-full' }}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Non-dismissible mandatory modal */}
      <AuthGateModal
        isOpen={showMandatoryModal}
        title={t('mandatoryTitle')}
        description={t('mandatoryDescription')}
        returnTo={pathname}
        onboardingTrigger={onboardingTrigger}
      />

      {/* Non-dismissible gated lock modal (after timer expires) */}
      <AuthGateModal
        isOpen={showGatedModal}
        title={t('gatedLockedTitle')}
        description={t('gatedLockedDescription')}
        returnTo={pathname}
        onboardingTrigger={onboardingTrigger}
      />

      {/* Paid content modal */}
      {showPaidModal && (
        <PaidContentModal
          isAuthenticated={isAuthenticated}
          pathname={pathname}
          onboardingTrigger={onboardingTrigger}
          t={t}
        />
      )}

      {isBlocked ? (
        // For paid content, don't render children at all (server already blocks content)
        // For other gates, show blurred placeholder
        showPaidModal ? null : (
          <div aria-hidden="true" className="pointer-events-none select-none blur-sm">
            {children}
          </div>
        )
      ) : (
        children
      )}
    </>
  )
}

/**
 * Paid-content modal shown when the buyer lands on a paid course without an
 * active entitlement. Anonymous visitors get a Google sign-in prompt; signed-in
 * visitors get pushed straight to the storefront to purchase — the coupon-code
 * flow was removed from this surface because it created friction for the 99%
 * case (people who want to buy, not redeem a code) and the redeem endpoint is
 * still callable programmatically for the edge cases that need it.
 */
function PaidContentModal({
  isAuthenticated,
  pathname,
  onboardingTrigger,
  t,
}: {
  isAuthenticated?: boolean
  pathname: string
  onboardingTrigger?: OnboardingTrigger
  t: (key: string) => string
}) {
  return (
    <Dialog open={true}>
      <DialogContent allowDismiss={false} className="sm:max-w-md">
        <DialogHeader className="text-center sm:text-center">
          <DialogTitle className="text-heading-xl">{t('paidTitle')}</DialogTitle>
          <DialogDescription className="mt-2">
            {isAuthenticated ? t('paidNoEntitlement') : t('paidNotLoggedIn')}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex flex-col items-center gap-content-gap">
          {!isAuthenticated ? (
            <SignInOptions
              returnTo={pathname}
              onboardingTrigger={onboardingTrigger}
              google={{ className: 'w-full' }}
            />
          ) : (
            <Button onClick={() => (window.location.href = '/products')} className="w-full">
              {t('goToStore')}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
