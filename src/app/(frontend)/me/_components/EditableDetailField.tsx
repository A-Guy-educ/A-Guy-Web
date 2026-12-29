'use client'

/**
 * One labelled input of the /me edit form, with an inline error line.
 *
 * @fileType component
 * @domain account
 */

import type { InputHTMLAttributes } from 'react'

import { cn } from '@/infra/utils/ui'
import { Input } from '@/ui/web/components/input'
import { Label } from '@/ui/web/components/label'
import { useTranslations } from '@/ui/web/providers/I18n'

import type { EditableField } from '../_lib/personal-details-form'

const INPUT_PROPS: Record<EditableField, InputHTMLAttributes<HTMLInputElement>> = {
  firstName: { autoComplete: 'given-name' },
  lastName: { autoComplete: 'family-name' },
  city: { autoComplete: 'address-level2' },
  studyGroup: { autoComplete: 'off' },
  // Numbers read left to right even on the Hebrew page, aligned with its labels.
  phone: {
    type: 'tel',
    inputMode: 'numeric',
    dir: 'ltr',
    autoComplete: 'tel',
    placeholder: '050-0000000',
    className: 'rtl:text-right',
  },
}

export function EditableDetailField({
  field,
  value,
  invalid,
  disabled,
  onChange,
}: {
  field: EditableField
  value: string
  invalid: boolean
  disabled: boolean
  onChange: (field: EditableField, value: string) => void
}) {
  const t = useTranslations('auth.account')
  const id = `me-${field}`
  const { className, ...inputProps } = INPUT_PROPS[field]

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-body-sm text-muted-foreground">
        {t(`me.${field}`)}
      </Label>
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(field, e.target.value)}
        maxLength={50}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        // 16px text keeps iOS Safari from zooming into the field on focus.
        className={cn('text-body-md', invalid && 'border-destructive', className)}
        {...inputProps}
      />
      {invalid ? (
        <p id={`${id}-error`} className="text-body-xs text-destructive">
          {t(`me.errors.${field}`)}
        </p>
      ) : null}
    </div>
  )
}
