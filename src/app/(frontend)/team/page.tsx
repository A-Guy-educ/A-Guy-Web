/**
 * Team page — "about us" page served at /team, in Hebrew or English.
 *
 * @fileType page
 * @domain marketing
 * @ai-summary Header + grid of team-member cards that open a profile dialog.
 * Language and direction follow the visitor's system locale; text lives in
 * team-text-he.ts / team-text-en.ts, photos and links in team-content.ts.
 * Linked from the global footer.
 */

import type { Metadata } from 'next'

import { getDirection } from '@/i18n/config'
import { getSystemLocale } from '@/i18n/server-locale'
import { mergeOpenGraph } from '@/infra/utils/mergeOpenGraph'

import { TeamGrid } from './_components/TeamGrid'
import { getTeamPageContent } from './team-content'

export async function generateMetadata(): Promise<Metadata> {
  const { copy } = getTeamPageContent(await getSystemLocale())
  const title = `${copy.metaTitle} | A-Guy`
  return {
    title,
    description: copy.metaDescription,
    openGraph: mergeOpenGraph({ title, description: copy.metaDescription }),
  }
}

export default async function TeamPage() {
  const locale = await getSystemLocale()
  const dir = getDirection(locale)
  const { copy, sections } = getTeamPageContent(locale)

  return (
    <main className="relative overflow-hidden" dir={dir} lang={locale}>
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-primary/15 via-accent/15 to-transparent blur-3xl"
      />

      <div className="container relative mx-auto max-w-7xl px-5 py-section-lg sm:px-8 sm:py-section-xl lg:px-12">
        <header className="mx-auto mb-16 max-w-3xl text-center sm:mb-20">
          <div
            dir="ltr"
            className="mb-5 inline-flex items-center gap-content-gap-xs rounded-full border border-border bg-card px-4 py-1.5 font-mono text-body-xs tracking-wider text-primary-text"
          >
            <span
              aria-hidden
              className="h-2.5 w-2.5 rounded-full bg-primary motion-safe:animate-pulse"
            />
            <span>{copy.badge}</span>
          </div>
          <h1 className="mb-5 text-display-sm font-extrabold tracking-tight text-foreground sm:text-display-md lg:text-display-lg">
            {copy.titleLead}{' '}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent rtl:bg-gradient-to-l">
              {copy.titleHighlight}
            </span>
          </h1>
          <p className="mx-auto max-w-2xl text-body-lg font-light leading-relaxed text-muted-foreground">
            {copy.intro}
          </p>
        </header>

        <TeamGrid sections={sections} copy={copy} dir={dir} lang={locale} />

        <p className="mt-16 border-t border-border pt-8 text-center text-body-sm text-muted-foreground">
          {copy.hint}
        </p>
      </div>
    </main>
  )
}
