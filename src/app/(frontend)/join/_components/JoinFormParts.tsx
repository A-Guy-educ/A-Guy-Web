'use client'

/**
 * Presentational pieces of the /join form: the "not found" notice, the submit
 * button, the "כבר רשום?" line, and the joining status.
 *
 * @fileType component
 * @domain classroom
 */

import { ArrowRight, Loader2 } from 'lucide-react'

import { useTranslations } from '@/ui/web/providers/I18n'

const SUBMIT_BUTTON =
  'mt-1 flex min-h-[52px] w-full items-center justify-center gap-content-gap-xs rounded-xl bg-nc-brand px-6 font-nc-display text-heading-md font-bold text-nc-paper transition-colors hover:bg-nc-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-brand-light focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-disabled'

/** Back from "כבר הייתי כאן" with an account that isn't on any class. */
export function JoinNotFoundNotice() {
  const t = useTranslations('studentJoin.notFound')
  return (
    <div
      role="status"
      className="flex flex-col gap-1 rounded-xl bg-nc-brand-tint p-card-padding-sm"
    >
      <p className="font-nc-display text-body-lg font-bold text-nc-brand-deep">{t('title')}</p>
      <p className="text-body-sm text-nc-ink-2">{t('body')}</p>
    </div>
  )
}

export function JoinSubmitButton({ label, isBusy }: { label: string; isBusy: boolean }) {
  const t = useTranslations('studentJoin')
  return (
    <button type="submit" disabled={isBusy} className={SUBMIT_BUTTON}>
      {isBusy ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          {t('submitting')}
        </>
      ) : (
        <>
          {label}
          <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
        </>
      )}
    </button>
  )
}

/** For whoever opened the form by mistake, or remembers they signed up already. */
export function AlreadyRegisteredLine({ onShowSignIn }: { onShowSignIn: () => void }) {
  const t = useTranslations('studentJoin')
  return (
    <p className="text-center text-body-sm text-nc-ink-2">
      {t('alreadyRegistered')}{' '}
      <button
        type="button"
        onClick={onShowSignIn}
        className="font-semibold text-nc-student-deep underline underline-offset-2 hover:text-nc-student"
      >
        {t('alreadyRegisteredLink')}
      </button>
    </p>
  )
}

export function JoinResumingStatus() {
  const t = useTranslations('studentJoin')
  return (
    <section
      role="status"
      className="flex w-full max-w-[480px] flex-col items-center gap-content-gap rounded-[20px] bg-nc-paper p-card-padding text-center"
    >
      <Loader2 className="h-8 w-8 animate-spin text-nc-brand" aria-hidden />
      <p className="text-body-md font-semibold">{t('resuming')}</p>
    </section>
  )
}
