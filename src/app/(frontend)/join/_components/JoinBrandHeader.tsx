'use client'

/**
 * /join's header: "The New Classroom 3D", with A-Guy as its partner. /join is
 * the school's way into A-Guy, so it carries the program's brand, not ours alone.
 *
 * @fileType component
 * @domain classroom
 */

import { CubeLogo } from '@/ui/web/newclass/CubeMark'
import { NewClassBrand } from '@/ui/web/newclass/NewClassHeader'
import { useTranslations } from '@/ui/web/providers/I18n'

export function JoinBrandHeader() {
  const t = useTranslations('studentJoin')

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-nc-line bg-nc-paper px-4 py-3.5 md:px-10">
      <div className="flex items-center gap-2.5 font-nc-display text-body-lg font-bold text-nc-ink">
        <CubeLogo size={32} />
        <span>
          <NewClassBrand />
        </span>
      </div>
      <span className="text-body-sm text-nc-ink-soft">
        {t('partner')}{' '}
        <b dir="ltr" className="text-nc-aguy">
          A-Guy
        </b>
      </span>
    </header>
  )
}
