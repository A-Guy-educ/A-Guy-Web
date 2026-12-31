/**
 * Stats Dashboard Page
 *
 * /stats - Student Statistics Dashboard
 */

import { redirect } from 'next/navigation'

import { getMeUser } from '@/infra/utils/getMeUser'
import { logger } from '@/infra/utils/logger'
import { getStudentClassProgress } from '@/server/services/classroom/student-class-progress'
import { StatsDashboard } from './_components/StatsDashboard'

export const metadata = { robots: { index: false, follow: false } }

interface StatsPageProps {
  searchParams: Promise<{
    courseId?: string
    timeframe?: string
  }>
}

export default async function StatsPage({ searchParams }: StatsPageProps) {
  // Auth gate - redirect to login if not authenticated
  const { user } = await getMeUser({
    nullUserRedirect: '/login',
  })

  if (!user) {
    redirect('/login')
  }

  const params = await searchParams
  const initialCourseId = params.courseId || 'all'
  const initialTimeframe = (params.timeframe as 'week' | 'month' | 'overall') || 'overall'
  // A school student's class section; failing to load it drops the section, not the page.
  const classProgress = await getStudentClassProgress(String(user.id)).catch((err) => {
    logger.error({ err }, 'Failed to load class progress for /stats')
    return null
  })

  return (
    <div className="container mx-auto px-4 py-section-sm">
      <StatsDashboard
        initialCourseId={initialCourseId}
        initialTimeframe={initialTimeframe}
        courses={[]}
        classProgress={classProgress}
      />
    </div>
  )
}
