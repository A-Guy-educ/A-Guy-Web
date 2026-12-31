'use client'

import { useState } from 'react'

import { Button } from '@/ui/web/components/button'
import { PageTransition } from '@/ui/web/components/page-transition'
import { useTranslations } from '@/ui/web/providers/I18n'

import { PersonalDetailsForm } from './_components/PersonalDetailsForm'
import { DETAIL_FIELDS, type PersonalDetails } from './_lib/personal-details-form'

export function MePageContent({ details }: { details: PersonalDetails }) {
  const t = useTranslations('auth.account')
  const [isEditing, setIsEditing] = useState(false)

  return (
    <PageTransition>
      <div className="container py-section-md">
        <div className="mx-auto max-w-2xl space-y-content-gap">
          <div className="flex items-center justify-between gap-content-gap">
            <h1 className="text-display-sm font-bold">{t('me.title')}</h1>
            {!isEditing && (
              <Button variant="outline" onClick={() => setIsEditing(true)}>
                {t('me.edit')}
              </Button>
            )}
          </div>
          {isEditing ? (
            <PersonalDetailsForm details={details} onClose={() => setIsEditing(false)} />
          ) : (
            <dl className="grid gap-content-gap rounded-lg border bg-card p-card-padding sm:grid-cols-2">
              {DETAIL_FIELDS.map((field) => (
                <div key={field}>
                  <dt className="text-body-sm text-muted-foreground">{t(`me.${field}`)}</dt>
                  <dd className="text-body-md font-medium">
                    {/* bdi keeps emails and phone numbers intact inside RTL text */}
                    <bdi>{details[field] || t('missing')}</bdi>
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </PageTransition>
  )
}
