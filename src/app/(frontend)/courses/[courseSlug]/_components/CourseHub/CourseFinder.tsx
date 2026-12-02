/**
 * What a starting point opens, as in the demo. Learning, practice and exams
 * become a referral: the teacher asks what the student is after, and a photo
 * or a few words get them matching lessons (the composer below does the
 * matching; the chapters below are there to pick from directly). Exams open
 * the demo's exam hub with "my prep plan" (our study plan). Homework asks for
 * a photo or file of the exercise, which opens Ask, and offers the student's
 * earlier Ask chats (see HomeworkPicker).
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import type { PlanCourse } from '@/app/(frontend)/study-plan/_components/planLessons'
import type { TeacherPersona } from '@/ui/web/privateLesson/teacherPersonas'
import { useTranslations } from '@/ui/web/providers/I18n'

import type { CourseHubAction } from './CourseWelcome'
import { ExamPrepPlan } from './ExamPrepPlan'
import { HomeworkPicker } from './HomeworkPicker'
import { UploadActions } from './UploadActions'

interface CourseFinderProps {
  kind: CourseHubAction
  persona: TeacherPersona
  /** The course, for the exam hub's prep plan to match topics to its lessons. */
  planCourse: PlanCourse
  isSignedIn: boolean
  loginHref: string
  onBack: () => void
  onCamera: () => void
  onUpload: () => void
}

export function CourseFinder({
  kind,
  persona,
  planCourse,
  isSignedIn,
  loginHref,
  onBack,
  onCamera,
  onUpload,
}: CourseFinderProps) {
  const t = useTranslations('coursePage.hub.finder')

  return (
    <section className="finder" aria-labelledby="finder-title">
      <button type="button" className="back-button" onClick={onBack}>
        <svg viewBox="0 0 24 24" className="pl-icon" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
        {t('back')}
      </button>

      {kind === 'exams' ? (
        <div className="exam-hub">
          <h2 id="finder-title">{t('examHubTitle')}</h2>
          <p className="finder-sub">{t('examHubSub')}</p>
          <ExamPrepPlan course={planCourse} isSignedIn={isSignedIn} loginHref={loginHref} />
        </div>
      ) : kind === 'homework' ? (
        <HomeworkPicker courseId={planCourse.id} isSignedIn={isSignedIn} loginHref={loginHref} />
      ) : (
        <>
          <div className="finder-teacher-question">
            <span className="pl-avatar" data-teacher={persona} aria-hidden="true" />
            <h2 id="finder-title">{t('topicTitle')}</h2>
          </div>
          <div className="finder-instruction">
            <strong>{t('topicInstruction')}</strong>
            <span>{t('topicHint')}</span>
          </div>
          <UploadActions t={t} onCamera={onCamera} onUpload={onUpload} />
        </>
      )}
    </section>
  )
}
