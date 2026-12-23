/**
 * /join?returning=1 — back from "כבר הייתי כאן" sign-in. A student on a class
 * roster goes straight to the class's course; any other account (new, or an
 * email that never joined) stays on /join to register first.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  user: null as { id: string } | null,
  courseSlug: null as string | null,
  findStudentClassCourseSlug: vi.fn(),
  redirect: vi.fn((to: string) => {
    throw new Error(`NEXT_REDIRECT ${to}`)
  }),
}))

vi.mock('next/navigation', () => ({ redirect: mocks.redirect }))
vi.mock('@/infra/utils/getMeUser', () => ({
  getMeUser: async () => ({ user: mocks.user, token: null }),
}))
vi.mock('@/i18n/server-locale', () => ({ getSystemLocale: async () => 'he' }))
vi.mock('@/server/services/classroom/class-enrollment', () => ({
  listJoinableSchools: async () => [],
  findStudentClassCourseSlug: mocks.findStudentClassCourseSlug,
}))
vi.mock('@/app/(frontend)/join/_components/StudentJoinForm', () => ({
  StudentJoinForm: () => null,
}))

import JoinPage from '@/app/(frontend)/join/page'

const visit = (search: Record<string, string>) =>
  JoinPage({ searchParams: Promise.resolve(search) })

/** The props the page hands the form. */
async function formProps(search: Record<string, string>) {
  const page = await visit(search)
  return (page.props as { children: { props: { signedIn: boolean; notFound: boolean } } }).children
    .props
}

describe('/join for a returning student', () => {
  beforeEach(() => {
    mocks.user = { id: 'u1' }
    mocks.findStudentClassCourseSlug.mockReset()
    mocks.findStudentClassCourseSlug.mockImplementation(async () => mocks.courseSlug)
    mocks.redirect.mockClear()
  })

  it("sends a student on a class straight to the class's course", async () => {
    mocks.courseSlug = 'כיתה-ט'

    await expect(visit({ returning: '1' })).rejects.toThrow('NEXT_REDIRECT')
    expect(mocks.findStudentClassCourseSlug).toHaveBeenCalledWith('u1')
    expect(mocks.redirect).toHaveBeenCalledWith(`/courses/${encodeURIComponent('כיתה-ט')}`)
  })

  it('keeps an account on no class at the form, told it was not found', async () => {
    mocks.courseSlug = null

    expect(await formProps({ returning: '1', onboard: '1' })).toEqual({
      schools: [],
      signedIn: true,
      notFound: true,
    })
    expect(mocks.redirect).not.toHaveBeenCalled()
  })

  it('shows the plain form when the sign-in did not happen', async () => {
    mocks.user = null

    expect(await formProps({ returning: '1' })).toMatchObject({ signedIn: false, notFound: false })
    expect(mocks.findStudentClassCourseSlug).not.toHaveBeenCalled()
  })

  it('leaves a signed-in visit without the flag alone', async () => {
    expect(await formProps({})).toMatchObject({ signedIn: true, notFound: false })
    expect(mocks.findStudentClassCourseSlug).not.toHaveBeenCalled()
  })
})
