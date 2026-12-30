import { describe, expect, it, vi } from 'vitest'

vi.mock('@/infra/utils/getMeUser', () => ({ getMeUser: vi.fn() }))
vi.mock('@/app/(frontend)/login/LoginPageContent', () => ({ LoginPageContent: () => null }))
vi.mock('@/app/(frontend)/account/AccountPageContent', () => ({ AccountPageContent: () => null }))
vi.mock('@/app/(frontend)/me/MePageContent', () => ({ MePageContent: () => null }))
vi.mock('@/app/(frontend)/stats/_components/StatsDashboard', () => ({ StatsDashboard: () => null }))
vi.mock('@/app/(frontend)/onboarding/persona/PersonaSelectionStep', () => ({
  PersonaSelectionStep: () => null,
}))
vi.mock('@/server/services/classroom/student-class-progress', () => ({
  getStudentClassProgress: vi.fn(),
}))
vi.mock('@/server/services/classroom/user-class-placement', () => ({
  getUserClassPlacement: vi.fn(),
}))

const NOINDEX = { index: false, follow: false }

describe('/login', () => {
  const robotsFor = async (query: Record<string, string>) => {
    const { generateMetadata } = await import('@/app/(frontend)/login/page')
    return (await generateMetadata({ searchParams: Promise.resolve(query) })).robots
  }

  it('is noindex with any query string', async () => {
    expect(await robotsFor({ returnTo: '/study' })).toEqual(NOINDEX)
    expect(await robotsFor({ auth_error: '1' })).toEqual(NOINDEX)
  })

  it('keeps the layout default without one', async () => {
    expect(await robotsFor({})).toBeUndefined()
  })
})

// These answer a signed-out crawler with 200 and an in-page redirect, not a real 307.
describe('pages that only work signed in', () => {
  it('are noindex', async () => {
    const pages = await Promise.all([
      import('@/app/(frontend)/account/page'),
      import('@/app/(frontend)/me/page'),
      import('@/app/(frontend)/stats/page'),
      import('@/app/(frontend)/onboarding/persona/page'),
    ])
    expect(pages.map(({ metadata }) => metadata.robots)).toEqual(pages.map(() => NOINDEX))
  })
})
