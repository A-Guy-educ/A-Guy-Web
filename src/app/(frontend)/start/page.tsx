import type { Metadata } from 'next'

import { getDirection } from '@/i18n/config'
import { getSystemLocale } from '@/i18n/server-locale'
import { sanitizeReturnTo, SITE_ROOT } from '@/infra/auth/oauth_sanitize'
import { getSharedLoginPolicy } from '@/infra/auth/shared-login/policy.env'
import { pageMetadata } from '@/infra/seo/pageMetadata'
import { isValidContentLocale } from '@/infra/types/content'
import { getContentDb } from '@/infra/db/content-db'
import { idCandidates } from '@/server/web-api/progress'
import { getMeUser } from '@/infra/utils/getMeUser'
import { getPublishedCourseList } from '@/server/services/course-list-service'

import { StartPageClient } from './StartPageClient'

export const revalidate = 60

export default async function StartPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { teacher, returnTo } = await searchParams
  // Set when sign-up sent a new account here as its onboarding: finish there
  // instead of on the picked course. The site root says nothing, so it doesn't count.
  const destination =
    typeof returnTo === 'string' ? sanitizeReturnTo(returnTo, getSharedLoginPolicy()) : SITE_ROOT
  const locale = await getSystemLocale()
  const contentLocale = isValidContentLocale(locale) ? locale : undefined
  const courses = await getPublishedCourseList(contentLocale)

  const { user } = await getMeUser()

  let isNewUser = true
  if (user?.id) {
    const db = await getContentDb()
    const settings = await db
      .collection('user_settings')
      .findOne({ user: { $in: idCandidates(user.id) } })
    isNewUser = !settings?.teacherProfile
  }

  return (
    <StartPageClient
      courses={courses}
      direction={getDirection(locale)}
      isNewUser={isNewUser}
      initialTeacherSlug={typeof teacher === 'string' ? teacher : undefined}
      returnTo={destination === SITE_ROOT ? undefined : destination}
    />
  )
}

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    title: 'Aguy - כניסה למערכת הלמידה החכמה',
    description: 'מערכת למידה אישית למתמטיקה עם שיעורים, תרגול, שאלות ומבחנים.',
  })
}
