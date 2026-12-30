// @vitest-environment jsdom
/** /stats "הכיתה החדשה": a school student's class lessons with their numbers. */
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ClassProgress } from '@/app/(frontend)/stats/_components/ClassProgress'
import type { StudentClassProgress } from '@/server/services/classroom/student-class-progress-shape'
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

const renderCard = (data: StudentClassProgress) =>
  render(
    <I18nProvider locale="he" messages={heMessages}>
      <ClassProgress data={data} />
    </I18nProvider>,
  )

afterEach(cleanup)

describe('ClassProgress', () => {
  it('shows each lesson with its completion, independence and score', () => {
    renderCard({
      className: 'ט׳ 2',
      courseSlug: 'grade-9',
      lessons: [
        {
          id: 'a',
          title: 'מקבילית – תכונות',
          type: 'learning',
          href: '/courses/grade-9/chapters/quads/lessons/parallelogram',
          completion: 60,
          independence: 40,
          score: 72,
        },
      ],
    })

    expect(screen.getByText('הכיתה החדשה')).toBeTruthy()
    expect(screen.getByText('ט׳ 2')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'מקבילית – תכונות' }).getAttribute('href')).toBe(
      '/courses/grade-9/chapters/quads/lessons/parallelogram',
    )
    const row = screen.getByRole('listitem')
    expect(row.textContent).toContain('לימוד')
    expect(row.textContent).toContain('הושלם60%')
    expect(row.textContent).toContain('עצמאות40%')
    expect(row.textContent).toContain('ציון72')
  })

  it('shows a dash for a lesson with no score or independence yet', () => {
    renderCard({
      className: '',
      courseSlug: 'grade-9',
      lessons: [
        {
          id: 'a',
          title: 'שיעור',
          type: 'practice',
          href: null,
          completion: 0,
          independence: null,
          score: null,
        },
      ],
    })

    const row = screen.getByRole('listitem')
    expect(row.textContent).toContain('עצמאות—')
    expect(row.textContent).toContain('ציון—')
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('points a student who started nothing to the class lessons', () => {
    renderCard({ className: 'ט׳ 2', courseSlug: 'grade-9', lessons: [] })

    expect(screen.getByText('עוד לא התחלת שיעורים בכיתה')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'לשיעורי הכיתה' }).getAttribute('href')).toBe(
      '/courses/grade-9',
    )
  })
})
