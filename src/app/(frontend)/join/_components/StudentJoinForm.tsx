'use client'

/**
 * The /join page body: the first-time form ("פעם ראשונה שלי") beside the
 * returning student's sign-in ("כבר הייתי כאן").
 *
 * First time: school → class → name and mobile, then sign in (Google, or an
 * email code) and come back here to finish; the class and details are then
 * added to their account and they land on the class's course. A brand-new
 * account goes through the `/start` card first, minus the course question
 * (the class set it).
 *
 * Returning: the page sends a student on a class roster straight to the
 * course; anyone else comes back here signed in (`notFound`) to register.
 *
 * @fileType component
 * @domain classroom
 */

import { useEffect, useRef, useState, type FormEvent } from 'react'

import { readPendingEmailCode } from '@/client/state/localStorage/pendingEmailCode'
import { SignInOptions } from '@/ui/web/auth/SignInOptions'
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
  invalidProfileFields,
  type JoinProfile,
  type ProfileField,
} from '../_lib/join-profile'
import { JoinClassFields } from './JoinClassFields'
import { fieldId, type FieldKey } from './JoinField'
import {
  AlreadyRegisteredLine,
  JoinNotFoundNotice,
  JoinResumingStatus,
  JoinSubmitButton,
} from './JoinFormParts'
import { JoinProfileFields } from './JoinProfileFields'
import { ReturningStudentBox } from './ReturningStudentBox'

type Problem = 'classNotFound' | 'failed'

/** Every field that still needs fixing, in form order. */
function invalidJoinFields(schoolId: string, classId: string, profile: JoinProfile): FieldKey[] {
  return [
    ...(schoolId ? [] : (['school'] as const)),
    ...(classId ? [] : (['class'] as const)),
    ...invalidProfileFields(profile),
  ]
}

/** Sign-up marks a brand-new account, which onboards once enrolled. */
const isNewAccount = () => new URLSearchParams(window.location.search).has(JOIN_ONBOARD_PARAM)

export function StudentJoinForm({
  schools,
  signedIn = false,
  notFound = false,
}: {
  schools: JoinableSchool[]
  signedIn?: boolean
  /** Back from "כבר הייתי כאן" signed in to an account on no class. */
  notFound?: boolean
}) {
  const t = useTranslations('studentJoin')

  // A lone school is picked already.
  const [schoolId, setSchoolId] = useState(schools.length === 1 ? schools[0].id : '')
  const [classId, setClassId] = useState('')
  const [profile, setProfile] = useState<JoinProfile>(EMPTY_PROFILE)
  const [invalid, setInvalid] = useState<FieldKey[]>([])
  const [isBusy, setIsBusy] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)
  const emailLoginEnabled = useEmailLoginEnabled()
  const [signInNeeded, setSignInNeeded] = useState(false)
  // Back from sign-in and finishing the join: the form gives way to a status,
  // since the enrollment and the next page can take a few seconds.
  const [resuming, setResuming] = useState(false)
  const [menuContainer, setMenuContainer] = useState<HTMLDivElement | null>(null)
  const signInRef = useRef<HTMLElement>(null)
  const returningRef = useRef<HTMLElement>(null)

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
    void join(pending, true, isNewAccount())
    // Runs once on mount; `join` and `schools` are stable for this purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Back from the mail app to a reloaded tab mid email sign-in for a join:
  // show that sign-in again (its form resumes on the code step); the join is
  // still saved. A code with no join behind it is the returning box's.
  useEffect(() => {
    if (emailLoginEnabled && readPendingEmailCode() && readPendingJoin()) setSignInNeeded(true)
  }, [emailLoginEnabled])

  useEffect(() => {
    if (signInNeeded) signInRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [signInNeeded])

  const fixed = (field: FieldKey) => setInvalid((current) => current.filter((f) => f !== field))

  const handleSchoolChange = (value: string) => {
    setSchoolId(value)
    setClassId('')
    fixed('school')
  }

  const handleClassChange = (value: string) => {
    setClassId(value)
    fixed('class')
  }

  const handleProfileChange = (field: ProfileField, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }))
    fixed(field)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const stillInvalid = invalidJoinFields(schoolId, classId, profile)
    setInvalid(stillInvalid)
    if (stillInvalid.length > 0) {
      document.getElementById(fieldId(stillInvalid[0]))?.focus()
      return
    }
    void join({ classId, profile }, false, isNewAccount())
  }

  const showReturningSignIn = () => {
    const box = returningRef.current
    box?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    box?.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true })
  }

  if (resuming) return <JoinResumingStatus />

  const submitLabel = signedIn
    ? t('submitSignedIn')
    : emailLoginEnabled
      ? t('submit')
      : t('submitGoogle')

  // Phones stack the returning box above the form, as in the design.
  return (
    <div
      ref={setMenuContainer}
      className="flex w-full max-w-[780px] flex-col-reverse gap-7 md:flex-row md:items-start md:justify-center"
    >
      <div className="flex w-full flex-col gap-content-gap md:max-w-[480px]">
        <form
          noValidate
          onSubmit={handleSubmit}
          aria-labelledby="join-title"
          className="flex flex-col gap-content-gap rounded-[20px] border border-nc-divider bg-nc-paper p-card-padding"
        >
          {notFound ? <JoinNotFoundNotice /> : null}
          <div className="flex flex-col gap-1">
            <h1 id="join-title" className="font-nc-display text-display-sm font-extrabold">
              {t('title')}
            </h1>
            <p className="text-body-md text-nc-ink-2">{t('subtitle')}</p>
          </div>

          <JoinClassFields
            schools={schools}
            schoolId={schoolId}
            classId={classId}
            invalid={invalid}
            onSchoolChange={handleSchoolChange}
            onClassChange={handleClassChange}
            menuContainer={menuContainer}
          />
          <JoinProfileFields profile={profile} invalid={invalid} onChange={handleProfileChange} />

          {invalid.length > 0 ? (
            <p role="alert" className="text-body-sm text-destructive">
              {t('errors.summary')}
            </p>
          ) : null}
          <JoinSubmitButton label={submitLabel} isBusy={isBusy} />
          {problem ? (
            <p role="status" className="text-center text-body-sm text-destructive">
              {t(`result.${problem}`)}
            </p>
          ) : null}
          {notFound ? null : <AlreadyRegisteredLine onShowSignIn={showReturningSignIn} />}
        </form>

        {/* Outside the join form: the email sign-in is a form of its own. */}
        {signInNeeded ? (
          <section
            ref={signInRef}
            className="flex flex-col gap-content-gap rounded-[20px] border border-nc-divider bg-nc-paper p-card-padding text-center"
          >
            <p className="text-body-md font-semibold">{t('signInToFinish')}</p>
            <SignInOptions returnTo={JOIN_RESUME_PATH} />
          </section>
        ) : null}
        <p className="text-center text-body-xs text-nc-ink-soft">{t('footnote')}</p>
      </div>

      <ReturningStudentBox ref={returningRef} otherAccount={notFound} allowEmail={!signInNeeded} />
    </div>
  )
}
