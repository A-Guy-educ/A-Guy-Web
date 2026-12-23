/**
 * Student Registration Page — /join
 *
 * The school's way into A-Guy, branded "The New Classroom 3D" (layout.tsx).
 * A first-time student picks school and class (from the Admin-owned
 * `schools` / `classes` collections), types their name and mobile, signs in
 * (Google or an email code), gets added to the class roster and lands on the
 * class's course.
 *
 * "כבר הייתי כאן" signs in and comes back with `?returning=1`: a student on a
 * class roster goes straight to the class's course, and any other account (a
 * new one, or an email that never joined) stays here to register first.
 *
 * @fileType page
 * @domain classroom
 */

import { redirect } from 'next/navigation'

import { getSystemLocale } from '@/i18n/server-locale'
import { getMeUser } from '@/infra/utils/getMeUser'
import { pageMetadata } from '@/infra/seo/pageMetadata'
import {
  findStudentClassCourseSlug,
  listJoinableSchools,
} from '@/server/services/classroom/class-enrollment'

import { RETURNING_PARAM } from './_lib/join-enrollment'
import { StudentJoinForm } from './_components/StudentJoinForm'

export const dynamic = 'force-dynamic'

interface JoinPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function JoinPage({ searchParams }: JoinPageProps) {
  const [params, schools, { user }] = await Promise.all([
    searchParams,
    listJoinableSchools(),
    getMeUser(),
  ])

  const returning = Boolean(user) && params[RETURNING_PARAM] !== undefined
  if (user && returning) {
    const courseSlug = await findStudentClassCourseSlug(user.id)
    if (courseSlug) redirect(`/courses/${encodeURIComponent(courseSlug)}`)
  }

  return (
    <main className="flex w-full flex-1 items-start justify-center px-4 pb-8 pt-7 md:px-10">
      <StudentJoinForm schools={schools} signedIn={Boolean(user)} notFound={returning} />
    </main>
  )
}

export async function generateMetadata() {
  const locale = await getSystemLocale()
  const isHebrew = locale === 'he'

  return pageMetadata({
    title: isHebrew ? 'רישום תלמיד' : 'Student registration',
    description: isHebrew ? 'בוחרים כיתה ומתחילים ללמוד' : 'Pick your class and start learning',
    noIndex: true,
  })
}
