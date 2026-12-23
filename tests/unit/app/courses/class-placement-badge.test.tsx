// @vitest-environment jsdom
/** The course page's top badge: a school student's school and class. */
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { ClassPlacementBadge } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/ClassPlacementBadge'
import { I18nProvider } from '@/ui/web/providers/I18n'

import heMessages from '../../../../src/i18n/he.json'

const renderBadge = (className: string | null, schoolName: string | null) =>
  render(
    <I18nProvider locale="he" messages={heMessages}>
      <ClassPlacementBadge placement={{ className, schoolName }} />
    </I18nProvider>,
  ).container

afterEach(cleanup)

describe('ClassPlacementBadge', () => {
  it('names the school and the class', () => {
    expect(renderBadge('ט׳ 1/2', 'תיכון אלון').textContent).toBe(
      'הכיתה שלך: תיכון אלון · כיתה ט׳ 1/2',
    )
  })

  it('names the class alone when its school is unknown', () => {
    expect(renderBadge('ט׳ 1/2', null).textContent).toBe('הכיתה שלך: כיתה ט׳ 1/2')
  })

  it('shows nothing for a student on no class', () => {
    expect(renderBadge(null, null).textContent).toBe('')
  })
})
