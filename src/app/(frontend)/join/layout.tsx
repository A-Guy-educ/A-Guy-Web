import type { ReactNode } from 'react'

import { getDirection } from '@/i18n/config'
import { getSystemLocale } from '@/i18n/server-locale'
import { newclassRubik } from '@/ui/web/newclass/newclassFont'

import { JoinBrandHeader } from './_components/JoinBrandHeader'

// /join wears "The New Classroom 3D" palette, which is light-only (like
// /newclass), so the page pins the light theme whatever the visitor's setting.
// The site header and footer are off here (LayoutChromeGate).
export default async function JoinLayout({ children }: { children: ReactNode }) {
  const locale = await getSystemLocale()

  return (
    <div
      data-theme="light"
      dir={getDirection(locale)}
      className={`${newclassRubik.variable} flex min-h-screen flex-col bg-nc-ground font-nc-body text-nc-ink [color-scheme:light]`}
    >
      <JoinBrandHeader />
      {children}
    </div>
  )
}
