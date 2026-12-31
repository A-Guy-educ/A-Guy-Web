import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { sanitizeReturnTo } from '@/infra/auth/oauth_sanitize'
import { getSharedLoginPolicy } from '@/infra/auth/shared-login/policy.env'
import { getMeUser } from '@/infra/utils/getMeUser'
import { isWhatsAppLoginConfigured } from '@/infra/whatsapp/cloud-api'
import { LoginPageContent } from './LoginPageContent'

interface LoginPageProps {
  searchParams: Promise<Record<string, string>>
}

/** `/login?returnTo=…` is one page per place a guest was sent from: none belongs in search. */
export async function generateMetadata({ searchParams }: LoginPageProps): Promise<Metadata> {
  const hasQuery = Object.keys(await searchParams).length > 0
  return {
    title: 'Log In',
    ...(hasQuery ? { robots: { index: false, follow: false } } : {}),
  }
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { user } = await getMeUser()

  if (user) {
    redirect('/home')
  }

  // Resolved here rather than in the form: deciding which sibling apps may be
  // redirected to needs the deployment's policy, and a client component cannot
  // read it — it would silently reject every sibling and send users home.
  const { returnTo } = await searchParams
  const destination = sanitizeReturnTo(returnTo, getSharedLoginPolicy())

  return <LoginPageContent returnTo={destination} whatsAppEnabled={isWhatsAppLoginConfigured()} />
}
