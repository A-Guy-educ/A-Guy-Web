import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { EMAIL_OPTION_HEADER, showsLoginEmailOption } from '@/infra/analytics/email-option-split'
import { isEmailLoginConfigured } from '@/infra/auth/email-login-config'
import { sanitizeReturnTo } from '@/infra/auth/oauth_sanitize'
import { getSharedLoginPolicy } from '@/infra/auth/shared-login/policy.env'
import { getMeUser } from '@/infra/utils/getMeUser'
import { isWhatsAppLoginConfigured } from '@/infra/whatsapp/cloud-api'
import { LoginPageContent } from './LoginPageContent'

export const metadata = { title: 'Log In' }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>
}) {
  const { user } = await getMeUser()

  if (user) {
    redirect('/home')
  }

  // Resolved here rather than in the form: deciding which sibling apps may be
  // redirected to needs the deployment's policy, and a client component cannot
  // read it — it would silently reject every sibling and send users home.
  const { returnTo } = await searchParams
  const destination = sanitizeReturnTo(returnTo, getSharedLoginPolicy())
  // Email-option test: the `google` group doesn't get email here either.
  // Middleware forwards the group as a header (a first visit's cookie is only
  // on the response).
  const emailOptionGroup = (await headers()).get(EMAIL_OPTION_HEADER)

  return (
    <LoginPageContent
      returnTo={destination}
      whatsAppEnabled={isWhatsAppLoginConfigured()}
      emailCodeEnabled={showsLoginEmailOption(isEmailLoginConfigured(), emailOptionGroup)}
    />
  )
}
