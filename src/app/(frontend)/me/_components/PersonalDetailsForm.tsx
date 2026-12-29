'use client'

/**
 * Edit mode of /me: inputs for the details the student may change, the rest
 * (class, school, study group, email) shown as they are. A save re-renders the page from
 * the server and only then returns to view mode, so the new details never
 * flash back to the old ones.
 *
 * @fileType component
 * @domain account
 */

import { useRouter } from 'next/navigation'
import { useState, useTransition, type FormEvent } from 'react'
import { toast } from 'sonner'

import { signalUserProfileChanged } from '@/client/utils/user-profile-signal'
import { Button } from '@/ui/web/components/button'
import { useTranslations } from '@/ui/web/providers/I18n'

import {
  DETAIL_FIELDS,
  draftFrom,
  invalidDetailFields,
  isEditableField,
  savePersonalDetails,
  type EditableField,
  type PersonalDetails,
} from '../_lib/personal-details-form'
import { EditableDetailField } from './EditableDetailField'

export function PersonalDetailsForm({
  details,
  onClose,
}: {
  details: PersonalDetails
  onClose: () => void
}) {
  const t = useTranslations('auth.account')
  const router = useRouter()
  const [draft, setDraft] = useState(() => draftFrom(details))
  const [invalid, setInvalid] = useState<EditableField[]>([])
  const [isSaving, setIsSaving] = useState(false)
  const [isRefreshing, startTransition] = useTransition()
  const isBusy = isSaving || isRefreshing

  const handleChange = (field: EditableField, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }))
    setInvalid((current) => current.filter((f) => f !== field))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const stillInvalid = invalidDetailFields(draft)
    setInvalid(stillInvalid)
    if (stillInvalid.length > 0) return

    setIsSaving(true)
    try {
      await savePersonalDetails(draft)
      signalUserProfileChanged()
      toast.success(t('me.saved'))
      startTransition(() => {
        router.refresh()
        onClose()
      })
    } catch {
      toast.error(t('me.saveFailed'))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-content-gap">
      <div className="grid gap-content-gap rounded-lg border bg-card p-card-padding sm:grid-cols-2">
        {DETAIL_FIELDS.map((field) =>
          isEditableField(field) ? (
            <EditableDetailField
              key={field}
              field={field}
              value={draft[field]}
              invalid={invalid.includes(field)}
              disabled={isBusy}
              onChange={handleChange}
            />
          ) : (
            <div key={field} className="flex flex-col gap-1.5">
              <p className="text-body-sm text-muted-foreground">{t(`me.${field}`)}</p>
              <p className="text-body-md text-muted-foreground">
                <bdi>{details[field] || t('missing')}</bdi>
              </p>
            </div>
          ),
        )}
      </div>
      <p className="text-body-sm text-muted-foreground">{t('me.lockedHint')}</p>
      <div className="flex justify-end gap-content-gap-xs">
        <Button type="button" variant="outline" onClick={onClose} disabled={isBusy}>
          {t('me.cancel')}
        </Button>
        <Button type="submit" disabled={isBusy}>
          {isBusy ? t('me.saving') : t('me.save')}
        </Button>
      </div>
    </form>
  )
}
