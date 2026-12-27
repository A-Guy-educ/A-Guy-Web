import type { Metadata, Viewport } from 'next'

import { cn } from '@/infra/utils/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import { Heebo, STIX_Two_Text } from 'next/font/google'
import React from 'react'

import { isEmailLoginConfigured } from '@/infra/auth/email-login-config'
import { isPasswordLoginEnabled } from '@/infra/config/system-params'
import { mergeOpenGraph } from '@/infra/utils/mergeOpenGraph'
import { Toaster } from '@/ui/web/components/toaster'
import { Footer } from '@/ui/web/footer/Component'
import { Header } from '@/ui/web/header/Component'
import { Providers } from '@/ui/web/providers'
import { EmailLoginProvider } from '@/ui/web/providers/EmailLoginProvider'
import { PasswordLoginProvider } from '@/ui/web/providers/PasswordLoginProvider'
import { InitTheme } from '@/ui/web/providers/Theme/InitTheme'
import { accentInitScript } from '@/client/state/localStorage/accentColor'
import { RouteLoadingIndicator } from '@/infra/loading/components/RouteLoadingIndicator'

import { defaultLocale, getDirection } from '@/i18n/config'
import { getSystemLocale } from '@/i18n/server-locale'
import { I18nProvider } from '@/ui/web/providers/I18n'
import './globals.css'
import { LayoutClient } from './LayoutClient'
import { LayoutChromeGate } from './LayoutChromeGate'
import { NavigationBar } from '@/ui/web/homepage/NavigationBar'
import { ActiveTimeProvider } from '@/client/providers/ActiveTimeProvider'
import { getBrand } from '@/brands'

const stixTwoText = STIX_Two_Text({
  subsets: ['latin'],
  variable: '--font-stix-two-text',
  display: 'swap',
})

// Heebo is the Hebrew sans the demo mockup used and mirrors the Assistant
// family the CSS referenced by name. next/font ships it so desktop browsers
// stop falling through to Segoe UI / -apple-system for Hebrew glyphs.
const heebo = Heebo({
  subsets: ['hebrew', 'latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-heebo',
  display: 'swap',
})

async function getMessages(locale: string) {
  const base = await import(`../../../src/i18n/${locale}.json`, { with: { type: 'json' } })
    .then((m) => m.default)
    .catch(() =>
      import(`../../../src/i18n/${defaultLocale}.json`, { with: { type: 'json' } }).then(
        (m) => m.default,
      ),
    )
  const brand = getBrand().messages[locale as 'en' | 'he'] ?? {}
  return { ...base, ...brand }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getSystemLocale()
  const messages = await getMessages(locale)
  const dir = getDirection(locale)

  const passwordLoginEnabled = await isPasswordLoginEnabled()

  return (
    <html
      className={cn(GeistSans.variable, GeistMono.variable, stixTwoText.variable, heebo.variable)}
      dir={dir}
      lang={locale}
      suppressHydrationWarning
    >
      <head>
        {/* Meta Business Suite domain verification for aguy.co.il. A literal tag rather than
            `metadata.verification`: Next streams generateMetadata output for regular browsers,
            and Meta needs it in the static <head>. */}
        <meta name="facebook-domain-verification" content="7civ1imcsmtq84jjo8rriykjf59s3a" />
        <InitTheme />
        {/* The system color, before the first paint (the picker only applies it while open). */}
        <script dangerouslySetInnerHTML={{ __html: accentInitScript() }} />
        {/* Brand theme colors injected as CSS variables */}
        <style>{`:root {
          --brand-primary-light: ${getBrand().config.themeColor.light};
          --brand-primary-dark:  ${getBrand().config.themeColor.dark};
        }`}</style>
      </head>
      <body>
        <I18nProvider locale={locale} messages={messages}>
          <Providers>
            <ActiveTimeProvider>
              <PasswordLoginProvider enabled={passwordLoginEnabled}>
                <EmailLoginProvider enabled={isEmailLoginConfigured()}>
                  <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:shadow-elevation-3"
                  >
                    Skip to content
                  </a>
                  <RouteLoadingIndicator />
                  <LayoutClient />
                  <LayoutChromeGate>
                    <Header />
                  </LayoutChromeGate>
                  <LayoutChromeGate>
                    <NavigationBar />
                  </LayoutChromeGate>
                  <div id="main-content" className="flex-1">
                    {children}
                  </div>
                  <LayoutChromeGate>
                    <Footer />
                  </LayoutChromeGate>
                  <Toaster />
                </EmailLoginProvider>
              </PasswordLoginProvider>
            </ActiveTimeProvider>
          </Providers>
        </I18nProvider>
      </body>
    </html>
  )
}

/**
 * Resolve `metadataBase` so relative URLs (og:image, canonicals) point to the
 * host the request actually arrived on. In production we always use the brand
 * host. On Vercel preview deployments we use the raw deploy URL so social
 * crawlers hitting `dev.aguy.co.il` fetch og:image from the same deployment —
 * otherwise og:image resolves to prod, which may not have the asset yet (or
 * at all for preview-only changes) and link previews fall through to a cached
 * default.
 */
function resolveMetadataBase(prodHost: string): URL {
  if (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL) {
    return new URL(`https://${process.env.VERCEL_URL}`)
  }
  return new URL(prodHost)
}

export async function generateMetadata(): Promise<Metadata> {
  const b = getBrand().config
  return {
    metadataBase: resolveMetadataBase(b.host),
    title: { default: b.defaultTitle, template: b.titleTemplate },
    description: b.description,
    keywords: b.keywords,
    authors: [b.author],
    creator: b.author.name,
    publisher: b.author.name,
    appleWebApp: { capable: true, statusBarStyle: 'default', title: b.appleWebApp.title },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: mergeOpenGraph(),
    twitter: {
      card: 'summary_large_image',
      site: b.social.twitterHandle,
      creator: b.social.twitterHandle,
    },
    icons: {
      // ?v=N invalidates clients that cached the earlier icon under the old
      // `Cache-Control: immutable, max-age=1y` header (which never revalidates
      // regardless of what we send next). Bump N whenever the icon changes;
      // visitors fetch the new resource on their next page load with no manual
      // cache clear needed.
      icon: '/favicon.svg?v=2',
      shortcut: '/favicon.ico?v=2',
      apple: '/apple-icon.png?v=2',
    },
    manifest: '/manifest.webmanifest',
  }
}

export async function generateViewport(): Promise<Viewport> {
  const b = getBrand().config
  return {
    themeColor: [
      { media: '(prefers-color-scheme: light)', color: b.themeColor.light },
      { media: '(prefers-color-scheme: dark)', color: b.themeColor.dark },
    ],
  }
}
