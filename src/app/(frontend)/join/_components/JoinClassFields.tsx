'use client'

/**
 * School and class pickers for the /join form. Each class shows its teacher
 * ("ט׳ 1/2 · המורה גיא"), so a student can tell parallel classes apart.
 *
 * @fileType component
 * @domain classroom
 */

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui/web/components/select'
import { useTranslations } from '@/ui/web/providers/I18n'
import type { JoinableClass, JoinableSchool } from '@/server/services/classroom/class-enrollment'

import { JoinField, fieldClass, fieldId, type FieldKey } from './JoinField'

// The open lists in the page's palette rather than the site accent.
const MENU = 'border-nc-line bg-nc-paper'
const OPTION = 'min-h-10 focus:bg-nc-brand-tint focus:text-nc-ink'

export function JoinClassFields({
  schools,
  schoolId,
  classId,
  invalid,
  onSchoolChange,
  onClassChange,
  menuContainer,
}: {
  schools: JoinableSchool[]
  schoolId: string
  classId: string
  invalid: readonly FieldKey[]
  onSchoolChange: (schoolId: string) => void
  onClassChange: (classId: string) => void
  /** Inside the page's light theme, so the open lists match the form. */
  menuContainer: HTMLElement | null
}) {
  const t = useTranslations('studentJoin')
  const school = schools.find((s) => s.id === schoolId)
  const classLabel = (c: JoinableClass) =>
    c.teacherName
      ? t('classOption').replace('{className}', c.name).replace('{teacher}', c.teacherName)
      : c.name

  return (
    <>
      <JoinField
        fieldKey="school"
        label={t('fields.school')}
        error={invalid.includes('school') && t('errors.school')}
      >
        <Select value={schoolId} onValueChange={onSchoolChange}>
          <SelectTrigger
            id={fieldId('school')}
            aria-invalid={invalid.includes('school') || undefined}
            className={fieldClass(invalid.includes('school'))}
          >
            <SelectValue placeholder={t('placeholders.school')} />
          </SelectTrigger>
          <SelectContent container={menuContainer} className={MENU}>
            {schools.map((s) => (
              <SelectItem key={s.id} value={s.id} className={OPTION}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </JoinField>

      <JoinField
        fieldKey="class"
        label={t('fields.class')}
        error={invalid.includes('class') && t('errors.class')}
      >
        <Select value={classId} disabled={!school} onValueChange={onClassChange}>
          <SelectTrigger
            id={fieldId('class')}
            aria-invalid={invalid.includes('class') || undefined}
            className={fieldClass(invalid.includes('class'))}
          >
            <SelectValue
              placeholder={school ? t('placeholders.class') : t('placeholders.classNeedsSchool')}
            />
          </SelectTrigger>
          <SelectContent container={menuContainer} className={MENU}>
            {school?.classes.map((c) => (
              <SelectItem key={c.id} value={c.id} className={OPTION}>
                {classLabel(c)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </JoinField>
    </>
  )
}
