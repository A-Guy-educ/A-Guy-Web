'use client'

import { Mail } from 'lucide-react'

import { cn } from '@/infra/utils/ui'
import { useTranslations } from '@/ui/web/providers/I18n'

/**
 * The email sign-in button from /login ("המשך עם מייל"), styled like the
 * Google button next to it. What it opens is up to the caller: the email-code
 * form in place, or the lesson's sign-in popup.
 */
export function EmailSignInButton({
  onClick,
  className,
  label,
}: {
  onClick: () => void
  className?: string
  /** Defaults to `auth.emailLogin.continueWithEmail`. */
  label?: React.ReactNode
}) {
  const t = useTranslations('auth.emailLogin')

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center rounded text-body-sm font-medium',
        'bg-card text-card-foreground border border-border cursor-pointer',
        'transition-all duration-fast hover:scale-[1.03] hover:shadow-card hover:bg-muted',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        className,
      )}
    >
      <Mail className="me-2 h-5 w-5 text-primary" aria-hidden="true" />
      {label ?? t('continueWithEmail')}
    </button>
  )
}
