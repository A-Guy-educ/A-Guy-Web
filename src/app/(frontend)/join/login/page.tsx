/**
 * School Student Sign-in — /join/login
 *
 * The link a school hands to students who already registered: sign-in only,
 * branded like /join (its layout). Sign-in returns to `/join?returning=1`,
 * which sends a student on a class roster to the class's course and gives
 * any new account the /join form first, so nobody gets in unregistered.
 *
 * Always asks to sign in, even when someone is signed in: school computers
 * are shared, and the account in this browser may be another student's.
 *
 * @fileType page
 * @domain classroom
 */

import { getSystemLocale } from '@/i18n/server-locale'
import { pageMetadata } from '@/infra/seo/pageMetadata'

import { SchoolLoginCard } from '../_components/SchoolLoginCard'

export default function SchoolLoginPage() {
  return (
    <main className="flex w-full flex-1 items-start justify-center px-4 pb-8 pt-10 md:px-10">
      <SchoolLoginCard />
    </main>
  )
}

export async function generateMetadata() {
  const locale = await getSystemLocale()
  const isHebrew = locale === 'he'

  return pageMetadata({
    title: isHebrew ? 'כניסה לכיתה' : 'Class sign-in',
    description: isHebrew ? 'כניסה לתלמידים שכבר נרשמו לכיתה' : 'Sign in for students in a class',
    noIndex: true,
  })
}
