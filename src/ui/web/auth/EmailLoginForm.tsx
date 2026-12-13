'use client'

import { Mail } from 'lucide-react'
import { useEffect, useState } from 'react'

import {
  clearPendingEmailCode,
  readPendingEmailCode,
  writePendingEmailCode,
} from '@/client/state/localStorage/pendingEmailCode'
import { trackOnboardingStep } from '@/client/utils/guest-session-beacon'
import type { OnboardingTrigger } from '@/infra/analytics/guest-session-event-contract'
import { cn } from '@/infra/utils/ui'
import { Button } from '@/ui/web/components/button'
import { Input } from '@/ui/web/components/input'
import { Label } from '@/ui/web/components/label'
import { useLocale, useTranslations } from '@/ui/web/providers/I18n'
import {
  sendEmailCodeAction,
  verifyEmailCodeAction,
} from '@/app/(frontend)/login/login_email-action'

const RESEND_COOLDOWN_SECONDS = 30
/** 16px on phones: iOS zooms the page into any smaller input on focus. */
const INPUT_TEXT = 'text-body-md sm:text-body-sm'

type Step = 'closed' | 'email' | 'code'

function cooldownLeft(sentAt: number): number {
  return Math.max(0, RESEND_COOLDOWN_SECONDS - Math.floor((Date.now() - sentAt) / 1000))
}

/**
 * Email + one-time-code login. Starts collapsed as a button matching the
 * Google one (or open, in the lesson dialog), opens to an email field, then
 * to the code we mailed. A code sent in the last few minutes brings it back
 * on the code step — the student may come back from the mail app to a
 * reloaded tab.
 */
export function EmailLoginForm({
  returnTo,
  className,
  initialStep = 'closed',
  onboardingTrigger,
}: {
  /** Where to go after signing in; the verify action sanitizes it again. */
  returnTo: string
  className?: string
  /** `email` opens straight on the address field (the lesson dialog). */
  initialStep?: 'closed' | 'email'
  /** Recorded with `emailChosen` when the collapsed button is opened. */
  onboardingTrigger?: OnboardingTrigger
}) {
  const t = useTranslations('auth.emailLogin')
  const locale = useLocale() === 'en' ? 'en' : 'he'
  const [step, setStep] = useState<Step>(initialStep)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [resendIn, setResendIn] = useState(0)

  // After mount, not in the initial state: the server render can't see storage.
  useEffect(() => {
    const pending = readPendingEmailCode()
    if (!pending) return
    setEmail(pending.email)
    setStep('code')
    setResendIn(cooldownLeft(pending.sentAt))
  }, [])

  useEffect(() => {
    if (resendIn <= 0) return
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendIn])

  function open() {
    setStep('email')
    if (onboardingTrigger) trackOnboardingStep('emailChosen', onboardingTrigger)
  }

  async function sendCode() {
    if (isLoading) return
    setError(null)
    setIsLoading(true)
    try {
      const result = await sendEmailCodeAction({ email, locale })
      if (result.success) {
        writePendingEmailCode(email.trim())
        setStep('code')
        setCode('')
        setResendIn(RESEND_COOLDOWN_SECONDS)
      } else {
        setError(t(`errors.${result.error}`))
      }
    } catch {
      setError(t('errors.unexpected'))
    } finally {
      setIsLoading(false)
    }
  }

  async function verifyCode() {
    if (isLoading) return
    setError(null)
    setIsLoading(true)
    try {
      const result = await verifyEmailCodeAction({ email, code, returnTo })
      if (result.success) {
        clearPendingEmailCode()
        window.location.href = result.destination
        return
      }
      setError(t(`errors.${result.error}`))
      setIsLoading(false)
    } catch {
      setError(t('errors.unexpected'))
      setIsLoading(false)
    }
  }

  if (step === 'closed') {
    return (
      <button
        type="button"
        onClick={open}
        className={cn(
          'inline-flex items-center justify-center rounded text-body-sm font-medium',
          'bg-card text-card-foreground border border-border cursor-pointer',
          'transition-all duration-fast hover:scale-[1.03] hover:shadow-card hover:bg-muted',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          className,
        )}
      >
        <Mail className="me-2 h-5 w-5 text-primary" aria-hidden="true" />
        {t('continueWithEmail')}
      </button>
    )
  }

  return (
    <form
      noValidate
      className="w-full space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        void (step === 'email' ? sendCode() : verifyCode())
      }}
    >
      {step === 'email' ? (
        <div className="space-y-1">
          <Label htmlFor="email-login-address">{t('emailLabel')}</Label>
          <Input
            id="email-login-address"
            type="email"
            inputMode="email"
            autoComplete="email"
            dir="ltr"
            autoFocus
            placeholder="name@example.com"
            className={INPUT_TEXT}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      ) : (
        <div className="space-y-1">
          <p className="text-body-sm text-muted-foreground">
            {t('codeSentTo').replace('{email}', email.trim())}
          </p>
          <Label htmlFor="email-login-code">{t('codeLabel')}</Label>
          <Input
            id="email-login-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            dir="ltr"
            autoFocus
            maxLength={6}
            className={cn('tracking-widest text-center', INPUT_TEXT)}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          />
          <p className="text-body-xs text-muted-foreground">{t('checkSpam')}</p>
        </div>
      )}

      {error && <p className="text-body-sm text-destructive">{error}</p>}

      <Button type="submit" className="w-full" disabled={isLoading}>
        {step === 'email'
          ? isLoading
            ? t('sending')
            : t('sendCode')
          : isLoading
            ? t('verifying')
            : t('verify')}
      </Button>

      {step === 'code' && (
        <div className="flex items-center justify-between text-body-sm">
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
            onClick={() => {
              clearPendingEmailCode()
              setStep('email')
              setError(null)
            }}
          >
            {t('changeEmail')}
          </button>
          <button
            type="button"
            disabled={resendIn > 0 || isLoading}
            className="text-muted-foreground hover:text-foreground underline-offset-4 hover:underline disabled:no-underline disabled:opacity-60"
            onClick={() => void sendCode()}
          >
            {resendIn > 0 ? t('resendIn').replace('{seconds}', String(resendIn)) : t('resend')}
          </button>
        </div>
      )}
    </form>
  )
}
