// @vitest-environment jsdom
/** The course page's top badge: a school student's school, without the class. */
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
  it('names the school only, not the class', () => {
    expect(renderBadge('ט׳ 1/2', 'תיכון אלון').textContent).toBe('בית הספר שלך: תיכון אלון')
  })

  it('shows nothing when the class has no school', () => {
    expect(renderBadge('ט׳ 1/2', null).textContent).toBe('')
  })

  it('shows nothing for a student on no class', () => {
    expect(renderBadge(null, null).textContent).toBe('')
  })
})
