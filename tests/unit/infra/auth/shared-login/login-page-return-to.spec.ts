import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mockGetMeUser = vi.hoisted(() => vi.fn())
// The request headers middleware forwarded (the email-option group rides on them).
const requestHeaders = vi.hoisted(() => ({ current: new Headers() }))

vi.mock('@/infra/utils/getMeUser', () => ({ getMeUser: mockGetMeUser }))
vi.mock('next/headers', () => ({ headers: async () => requestHeaders.current }))
vi.mock('next/navigation', () => ({
  redirect: (to: string) => {
    throw new Error(`redirected to ${to}`)
  },
}))

async function renderLoginPageProps(returnTo: string) {
  const { default: LoginPage } = await import('@/app/(frontend)/login/page')
  const element = (await LoginPage({
    searchParams: Promise.resolve({ returnTo }),
  })) as { props: { returnTo: string; emailCodeEnabled: boolean } }

  return element.props
}

async function renderLoginPage(returnTo: string) {
  return (await renderLoginPageProps(returnTo)).returnTo
}

/**
 * The login page resolves `returnTo` because only the server knows which
 * sibling apps are trusted. When the form did this itself the check ran in the
 * browser, where the configuration is invisible, and every sibling redirect
 * silently became the home page.
 */
describe('login page resolves returnTo on the server', () => {
  beforeEach(() => {
    mockGetMeUser.mockResolvedValue({ user: null })
    requestHeaders.current = new Headers()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('passes a trusted sibling destination through to the form', async () => {
    vi.stubEnv('ROOT_DOMAIN', 'aguy.co.il')

    expect(await renderLoginPage('https://app2.aguy.co.il/dashboard')).toBe(
      'https://app2.aguy.co.il/dashboard',
    )
  })

  it('falls back to the site root for an untrusted destination', async () => {
    vi.stubEnv('ROOT_DOMAIN', 'aguy.co.il')

    expect(await renderLoginPage('https://evil.com/steal')).toBe('/')
  })

  it('keeps relative destinations working when shared login is off', async () => {
    vi.stubEnv('ROOT_DOMAIN', '')
    expect(await renderLoginPage('/courses/algebra')).toBe('/courses/algebra')
  })
})

/**
 * Email-option test: /login follows the browser's group, so the `google`
 * control group can't reach email login through it.
 */
describe('login page follows the email-option group', () => {
  const emailCodeEnabledFor = async (group: string | null) => {
    requestHeaders.current = new Headers(group ? { 'x-email-option': group } : {})
    return (await renderLoginPageProps('/')).emailCodeEnabled
  }

  beforeEach(() => {
    mockGetMeUser.mockResolvedValue({ user: null })
    vi.stubEnv('EMAIL_LOGIN_ENABLED', 'true')
    vi.stubEnv('RESEND_API_KEY', 're_test')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('hides email from the google group only', async () => {
    expect(await emailCodeEnabledFor('google')).toBe(false)
    expect(await emailCodeEnabledFor('email')).toBe(true)
    expect(await emailCodeEnabledFor(null)).toBe(true)
  })

  it('offers email to nobody while email login is off', async () => {
    vi.stubEnv('EMAIL_LOGIN_ENABLED', '')
    expect(await emailCodeEnabledFor('email')).toBe(false)
    expect(await emailCodeEnabledFor(null)).toBe(false)
  })
})
