'use client'

/**
 * A school student's school, at the top of the course page under "The New
 * Classroom 3D" mark, so it's plain this is their school's A-Guy. The school
 * alone: the class isn't named. A class with no school shows nothing.
 *
 * @fileType component
 * @domain classroom
 */

import type { UserClassPlacement } from '@/server/services/classroom/user-class-placement'
import { CubeLogo } from '@/ui/web/newclass/CubeMark'
import { useTranslations } from '@/ui/web/providers/I18n'

export function ClassPlacementBadge({ placement }: { placement: UserClassPlacement }) {
  const t = useTranslations('coursePage.classPlacement')
  const { schoolName } = placement
  if (!schoolName) return null

  return (
    <div className="flex justify-center px-5 pt-3.5">
      <p className="inline-flex items-center gap-content-gap-xs rounded-full bg-nc-brand-tint px-3.5 py-1.5 text-body-sm font-semibold text-nc-brand-deep">
        <CubeLogo size={18} />
        <span className="sr-only">{t('label')}: </span>
        {schoolName}
      </p>
    </div>
  )
}
