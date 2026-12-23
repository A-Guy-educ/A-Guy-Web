'use client'

/**
 * "כבר הייתי כאן": a student who registered before signs in and skips the
 * form. Back from sign-in, the page checks the account is on a class roster;
 * one that isn't (a new email, say) is held at the form, and this box then
 * offers to try the account they did register with.
 *
 * @fileType component
 * @domain classroom
 */

import type { Ref } from 'react'

import { SignInOptions } from '@/ui/web/auth/SignInOptions'
import { useTranslations } from '@/ui/web/providers/I18n'

import { JOIN_RETURNING_PATH } from '../_lib/join-enrollment'

export function ReturningStudentBox({
  ref,
  otherAccount,
  allowEmail,
}: {
  ref?: Ref<HTMLElement>
  /** Back from a sign-in whose account wasn't on any class. */
  otherAccount: boolean
  /** False while the join's own sign-in shows an email form. */
  allowEmail: boolean
}) {
  const t = useTranslations('studentJoin.returning')

  return (
    <section
      ref={ref}
      aria-labelledby="join-returning-title"
      className="flex w-full scroll-mt-6 flex-col gap-content-gap-sm rounded-[20px] bg-nc-student-tint p-card-padding md:w-[260px] md:shrink-0"
    >
      <h2
        id="join-returning-title"
        className="font-nc-display text-heading-md font-extrabold text-nc-ink"
      >
        {t(otherAccount ? 'otherAccountTitle' : 'title')}
      </h2>
      <p className="text-body-md leading-relaxed text-nc-ink-2">
        {t(otherAccount ? 'otherAccountBody' : 'body')}
      </p>
      <SignInOptions
        returnTo={JOIN_RETURNING_PATH}
        googleLabel={t('signIn')}
        allowEmail={allowEmail}
        emailWhenSignedIn
      />
    </section>
  )
}
