/**
 * The teacher's line about the student's last lesson, under the greeting
 * (see getTeacherFeedback): one short sentence, plus a link back into an
 * unfinished lesson or to retry a weak one.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import { SystemLink } from '@/infra/loading/components/SystemLink'
import { type TeacherFeedback, feedbackLink } from '@/lib/teacher-feedback/feedbackSentences'
import { useTranslations } from '@/ui/web/providers/I18n'

import { buildLessonHref } from '../CourseComposer/courseComposerLinks'
import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { trackLessonOpen } from '../LessonListTab/trackLessonOpen'
import { RowChevron } from './ActivityIcon'
import { bareLessonTitle } from './useLessonLabel'

interface TeacherFeedbackLineProps {
  feedback: TeacherFeedback
  /** The lesson the line is about; null when it isn't in this page's list. */
  node: LessonSearchNode | null
  courseSlug: string
  /** A lesson the greeting already links to, which gets no second link here. */
  linkedLessonId?: string | null
}

export function TeacherFeedbackLine({
  feedback,
  node,
  courseSlug,
  linkedLessonId = null,
}: TeacherFeedbackLineProps) {
  const t = useTranslations('coursePage.hub.feedback')
  const link = feedbackLink(feedback.kind)
  const href =
    link && node && node.lesson.id !== linkedLessonId ? buildLessonHref(node, courseSlug) : null

  return (
    <div className="teacher-feedback">
      <p>{t(`sentences.${feedback.sentence}`)}</p>
      {href && node && (
        <SystemLink
          href={href}
          className="next-link"
          onClick={() => trackLessonOpen(node.lesson, courseSlug)}
        >
          <span>
            {t(`link.${link}`)} <strong>{bareLessonTitle(node)}</strong>
          </span>
          <RowChevron />
        </SystemLink>
      )}
    </div>
  )
}
