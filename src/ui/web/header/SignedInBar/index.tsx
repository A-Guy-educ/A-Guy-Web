'use client'

import { ChevronRight } from 'lucide-react'

import { useSubscriptionsHref } from '@/client/hooks/useSubscriptionsHref'
import { SystemLink } from '@/infra/loading/components/SystemLink'
import type { User } from '@/infra/types/content'
import { getUserTierSlug } from '@/lib/tiers'
import { BrandLogo } from '@/ui/web/BrandLogo'
import { Button } from '@/ui/web/components/button'
import { useTranslations } from '@/ui/web/providers/I18n'
import { UserDropdown } from '@/ui/web/UserDropdown'
import { ExamCountdownLink } from './ExamCountdownLink'

export function SignedInBar({ user }: { user: User }) {
  const t = useTranslations('common.header')
  const tPlans = useTranslations('subscriptions')
  const subscribeHref = useSubscriptionsHref()
  const tier = getUserTierSlug(user as { currentTier?: string | null })

  return (
    // Phones: the sides take only what they need, so the upgrade button can't
    // run into the exam countdown; from md the countdown is truly centred.
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-content-gap-xs md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-content-gap">
      <div className="flex min-w-0 items-center gap-content-gap-xs justify-self-start md:gap-content-gap">
        <SystemLink
          href="/"
          className="flex-shrink-0 transition-opacity hover:opacity-80"
          aria-label={t('home')}
        >
          <BrandLogo className="h-9 w-auto md:h-11" />
        </SystemLink>
        <div className="hidden h-8 w-px bg-border md:block" aria-hidden />
        <div className="hidden flex-col whitespace-nowrap leading-tight md:flex">
          <span className="text-body-xs text-muted-foreground">{t('myPlan')}</span>
          <span className="text-body-sm font-bold">{tPlans(`tiers.${tier}.name`)}</span>
        </div>
      </div>

      <ExamCountdownLink courseId={user.courseSelection?.courseId} />

      <div className="flex items-center gap-content-gap-xs justify-self-end">
        {tier !== 'premium' && (
          // Compact on phones so it fits beside the avatar. The text size sits
          // on the span: cn() would drop a text-body-* passed next to the
          // button's text colour.
          <Button size="sm" asChild className="h-8 px-2.5 sm:h-9 sm:px-3">
            <SystemLink href={subscribeHref}>
              <span className="text-body-xs sm:text-body-sm">{t('upgrade')}</span>
              <ChevronRight className="hidden h-4 w-4 sm:block rtl:rotate-180" aria-hidden />
            </SystemLink>
          </Button>
        )}
        <UserDropdown user={user} />
      </div>
    </div>
  )
}
