// @vitest-environment jsdom
/** The teacher's line about the last lesson under the course page greeting. */
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { TeacherFeedbackLine } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/TeacherFeedbackLine'
import type { LessonSearchNode } from '@/app/(frontend)/courses/[courseSlug]/_components/LessonListTab/lessonRoadmapTypes'
import type { TeacherFeedback } from '@/lib/teacher-feedback/feedbackSentences'
import { I18nProvider } from '@/ui/web/providers/I18n'

import heMessages from '../../../../src/i18n/he.json'

vi.mock('@/infra/loading/components/SystemLink', () => ({
  SystemLink: ({
    href,
    children,
    className,
  }: {
    href: string
    children: React.ReactNode
    className?: string
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}))

const node: LessonSearchNode = {
  lesson: { id: 'L1', title: 'מקביליות - תרגול', slug: 'parallelograms' },
  chapterSlug: 'quads',
  displayIndex: 1,
  lessonType: 'practice',
}

const renderLine = (feedback: TeacherFeedback, linkedLessonId?: string) =>
  render(
    <I18nProvider locale="he" messages={heMessages}>
      <TeacherFeedbackLine
        feedback={feedback}
        node={node}
        courseSlug="grade-9"
        linkedLessonId={linkedLessonId}
      />
    </I18nProvider>,
  )

afterEach(cleanup)

describe('TeacherFeedbackLine', () => {
  it('praises without a link after a strong lesson', () => {
    renderLine({ kind: 'high', sentence: 'high2', lessonId: 'L1' })
    expect(screen.getByText('איזו אליפות!')).toBeTruthy()
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('links a weak lesson to a retry', () => {
    renderLine({ kind: 'low', sentence: 'low4', lessonId: 'L1' })
    expect(screen.getByText('טעויות הן חלק מהדרך. ננסה שוב?')).toBeTruthy()
    const link = screen.getByRole('link')
    expect(link.textContent).toBe('לנסות שוב: מקביליות')
    expect(link.getAttribute('href')).toBe('/courses/grade-9/chapters/quads/lessons/parallelograms')
  })

  it('links an unfinished lesson to continue it', () => {
    renderLine({ kind: 'continue', sentence: 'continue2', lessonId: 'L1' })
    expect(screen.getByRole('link').textContent).toBe('להמשיך את השיעור: מקביליות')
  })

  it('leaves the link out when the greeting already links to that lesson', () => {
    renderLine({ kind: 'continue', sentence: 'continue2', lessonId: 'L1' }, 'L1')
    expect(screen.getByText('ממשיכים מהמקום שבו עצרנו?')).toBeTruthy()
    expect(screen.queryByRole('link')).toBeNull()
  })
})
