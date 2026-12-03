'use client'

import { Loader2 } from 'lucide-react'
import type { Components } from 'react-markdown'

import type { Media } from '@/infra/types/content'
import { useLocale, useTranslations } from '@/ui/web/providers/I18n'
import { MathMarkdown } from '@/ui/web/shared/MathMarkdown'
import { useAnswersFile } from './useAnswersFile'

/**
 * Mirrors the scroll view's solutions list: a bold exercise number per
 * "## 1" heading, then the part answers ("- **א.** …") indented under it.
 */
const ANSWER_COMPONENTS: Components = {
  h2: ({ children }) => (
    <h2 className="mt-content-gap-lg font-bold text-primary first:mt-0">{children}</h2>
  ),
  ul: ({ children }) => (
    <ul className="mt-content-gap-xs flex list-none flex-col gap-content-gap-xs ps-4">
      {children}
    </ul>
  ),
  li: ({ children }) => <li className="leading-relaxed text-foreground">{children}</li>,
  strong: ({ children }) => <span className="font-semibold text-foreground/80">{children}</span>,
}

/** The "final answers" tool for lessons whose answer key is an uploaded markdown file. */
export function AnswersFilePanel({ file }: { file: Media }) {
  const t = useTranslations('courses.chatTools')
  const locale = useLocale()
  const dir: 'ltr' | 'rtl' = locale?.toLowerCase().startsWith('he') ? 'rtl' : 'ltr'
  const answers = useAnswersFile(file)

  if (answers.status === 'loading') {
    return (
      <div className="flex h-full items-center justify-center gap-content-gap-xs p-card-padding text-body-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        {t('answersLoading')}
      </div>
    )
  }

  if (answers.status === 'error') {
    return (
      <p className="p-card-padding text-center text-body-sm text-muted-foreground">
        {t('answersLoadError')}
      </p>
    )
  }

  return (
    <div className="p-card-padding-sm" dir={dir}>
      <MathMarkdown content={answers.markdown} components={ANSWER_COMPONENTS} />
    </div>
  )
}
