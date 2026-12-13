'use client'

/**
 * Student join form: school → class → name and mobile, then "קדימה".
 * Signed-out students sign in (Google, or an email code) and come back here to finish;
 * the class and details are then added to their account and they land on the
 * class's course. A brand-new account goes through the `/start` card first,
 * minus the course question (the class set it).
 *
 * @fileType component
 * @domain classroom
 */

import { ArrowRight, Loader2 } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'

import { readPendingEmailCode } from '@/client/state/localStorage/pendingEmailCode'
import { SignInOptions } from '@/ui/web/auth/SignInOptions'
import { Button } from '@/ui/web/components/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui/web/components/select'
import { useEmailLoginEnabled } from '@/ui/web/providers/EmailLoginProvider'
import { useTranslations } from '@/ui/web/providers/I18n'
import type { JoinableSchool } from '@/server/services/classroom/class-enrollment'
import { JOIN_ONBOARD_PARAM } from '@/infra/onboarding/redirect'

import {
  clearPendingJoin,
  GOOGLE_SIGN_IN_HREF,
  JOIN_RESUME_PATH,
  joinOnboardingHref,
  readPendingJoin,
  RESUME_PARAM,
  requestEnroll,
  savePendingJoin,
  type PendingJoin,
} from '../_lib/join-enrollment'
import {
  EMPTY_PROFILE,
  firstInvalidProfileField,
  type JoinProfile,
  type ProfileField,
} from '../_lib/join-profile'
import { JoinField, fieldClass, fieldId, type FieldKey } from './JoinField'
import { JoinProfileFields } from './JoinProfileFields'

type Problem = 'classNotFound' | 'failed'

export function StudentJoinForm({ schools }: { schools: JoinableSchool[] }) {
  const t = useTranslations('studentJoin')

  const [schoolId, setSchoolId] = useState('')
  const [classId, setClassId] = useState('')
  const [profile, setProfile] = useState<JoinProfile>(EMPTY_PROFILE)
  const [missing, setMissing] = useState<FieldKey | null>(null)
  const [isBusy, setIsBusy] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)
  const emailLoginEnabled = useEmailLoginEnabled()
  const [signInNeeded, setSignInNeeded] = useState(false)
  // Back from sign-in and finishing the join: the form gives way to a status,
  // since the enrollment and the next page can take a few seconds.
  const [resuming, setResuming] = useState(false)
  const signInRef = useRef<HTMLElement>(null)

  const school = schools.find((s) => s.id === schoolId)

  // A resumed join that failed is dropped, flags and all, so it isn't retried.
  const settleResumedJoin = () => {
    clearPendingJoin()
    window.history.replaceState(null, '', window.location.pathname)
  }

  const join = async (pending: PendingJoin, afterSignIn: boolean, onboard = false) => {
    setIsBusy(true)
    setProblem(null)
    try {
      const outcome = await requestEnroll(pending)
      // Leaving the page: keep the spinner up until the navigation lands.
      if (outcome.kind === 'enrolled') {
        const next = onboard ? joinOnboardingHref(outcome.courseHref) : outcome.courseHref
        if (!afterSignIn) {
          window.location.assign(next)
          return
        }
        // Resumed: the first signed-in load may still reload this page (see
        // readPendingJoin), even after this answer, and a reload cancels the
        // navigation below. So the join stays saved and the URL keeps its flags,
        // for the reload to finish it again. replace() keeps Back out of it.
        window.location.replace(next)
        return
      }
      if (afterSignIn) settleResumedJoin()
      if (outcome.kind === 'signInRequired' && !afterSignIn) {
        savePendingJoin(pending)
        // With email sign-in on, the student picks Google or an email code;
        // otherwise straight to Google, as before.
        if (!emailLoginEnabled) {
          window.location.assign(GOOGLE_SIGN_IN_HREF)
          return
        }
        setSignInNeeded(true)
        setIsBusy(false)
        return
      }
      setProblem(outcome.kind === 'classNotFound' ? 'classNotFound' : 'failed')
    } catch {
      // No answer (offline, or the page is reloading): a resumed join stays
      // saved, so a reload tries it again.
      setProblem('failed')
    }
    setResuming(false)
    setIsBusy(false)
  }

  // Back from sign-in: finish the join the student started.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (!params.has(RESUME_PARAM)) return
    // Sign-up marks a brand-new account, which onboards once enrolled.
    const onboard = params.has(JOIN_ONBOARD_PARAM)
    const pending = readPendingJoin()
    const owner = pending && schools.find((s) => s.classes.some((c) => c.id === pending.classId))
    if (!pending || !owner) {
      settleResumedJoin()
      return
    }
    setSchoolId(owner.id)
    setClassId(pending.classId)
    setProfile(pending.profile)
    setResuming(true)
    void join(pending, true, onboard)
    // Runs once on mount; `join` and `schools` are stable for this purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Back from the mail app to a reloaded tab mid email sign-in: show the
  // sign-in again (its form resumes on the code step); the join is still saved.
  useEffect(() => {
    if (emailLoginEnabled && readPendingEmailCode()) setSignInNeeded(true)
  }, [emailLoginEnabled])

  useEffect(() => {
    if (signInNeeded) signInRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [signInNeeded])

  const handleProfileChange = (field: ProfileField, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }))
    setMissing(null)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const firstMissing: FieldKey | null = !schoolId
      ? 'school'
      : !classId
        ? 'class'
        : firstInvalidProfileField(profile)
    setMissing(firstMissing)
    if (firstMissing) {
      document.getElementById(fieldId(firstMissing))?.focus()
      return
    }
    void join({ classId, profile }, false)
  }

  const invalidProfileField = missing === 'school' || missing === 'class' ? null : missing

  if (resuming) {
    return (
      <section
        role="status"
        className="flex flex-col items-center gap-content-gap rounded-2xl bg-card p-card-padding text-center shadow-elevation-1"
      >
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
        <p className="text-body-md font-semibold text-foreground">{t('resuming')}</p>
      </section>
    )
  }

  return (
    <>
      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-content-gap rounded-2xl bg-card p-card-padding shadow-elevation-1"
      >
        <JoinField
          fieldKey="school"
          label={t('fields.school')}
          error={missing === 'school' && t('errors.school')}
        >
          <Select
            value={schoolId}
            onValueChange={(v) => {
              setSchoolId(v)
              setClassId('')
              setMissing(null)
            }}
          >
            <SelectTrigger id={fieldId('school')} className={fieldClass(missing === 'school')}>
              <SelectValue placeholder={t('placeholders.school')} />
            </SelectTrigger>
            <SelectContent>
              {schools.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </JoinField>

        <JoinField
          fieldKey="class"
          label={t('fields.class')}
          error={missing === 'class' && t('errors.class')}
        >
          <Select
            value={classId}
            disabled={!school}
            onValueChange={(v) => {
              setClassId(v)
              setMissing(null)
            }}
          >
            <SelectTrigger id={fieldId('class')} className={fieldClass(missing === 'class')}>
              <SelectValue
                placeholder={school ? t('placeholders.class') : t('placeholders.classNeedsSchool')}
              />
            </SelectTrigger>
            <SelectContent>
              {school?.classes.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </JoinField>

        <JoinProfileFields
          profile={profile}
          invalid={invalidProfileField}
          onChange={handleProfileChange}
        />

        <Button
          type="submit"
          disabled={isBusy}
          className="mt-1 h-14 w-full gap-content-gap-xs rounded-xl text-heading-md font-bold"
        >
          {isBusy ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
              {t('submitting')}
            </>
          ) : (
            <>
              {t('submit')}
              <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
            </>
          )}
        </Button>

        {problem ? (
          <p role="status" className="text-center text-body-sm text-destructive">
            {t(`result.${problem}`)}
          </p>
        ) : null}
      </form>
      {/* Outside the join form: the email sign-in is a form of its own. */}
      {signInNeeded ? (
        <section
          ref={signInRef}
          className="flex flex-col gap-content-gap rounded-2xl bg-card p-card-padding text-center shadow-elevation-1"
        >
          <p className="text-body-md font-semibold text-foreground">{t('signInToFinish')}</p>
          <SignInOptions returnTo={JOIN_RESUME_PATH} />
        </section>
      ) : null}
    </>
  )
}
