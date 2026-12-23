'use client'

/**
 * The school students' own sign-in (/join/login): just the way in, for
 * students who registered on /join. Back from sign-in, /join decides: a
 * student on a class roster goes to the class's course, and a new account
 * gets the /join form to register first.
 *
 * @fileType component
 * @domain classroom
 */

import { SystemLink } from '@/infra/loading/components/SystemLink'
import { SignInOptions } from '@/ui/web/auth/SignInOptions'
import { useTranslations } from '@/ui/web/providers/I18n'

import { JOIN_RETURNING_PATH } from '../_lib/join-enrollment'

export function SchoolLoginCard() {
  const t = useTranslations('studentJoin.login')

  return (
    <section
      aria-labelledby="school-login-title"
      className="flex w-full max-w-[420px] flex-col gap-content-gap rounded-[20px] border border-nc-divider bg-nc-paper p-card-padding text-center"
    >
      <div className="flex flex-col gap-1">
        <h1 id="school-login-title" className="font-nc-display text-display-sm font-extrabold">
          {t('title')}
        </h1>
        <p className="text-body-md text-nc-ink-2">{t('body')}</p>
      </div>
      <SignInOptions returnTo={JOIN_RETURNING_PATH} googleLabel={t('signIn')} emailWhenSignedIn />
      <p className="text-body-sm text-nc-ink-2">
        {t('firstTime')}{' '}
        <SystemLink
          href="/join"
          className="font-semibold text-nc-student-deep underline underline-offset-2 hover:text-nc-student"
        >
          {t('firstTimeLink')}
        </SystemLink>
      </p>
    </section>
  )
}
