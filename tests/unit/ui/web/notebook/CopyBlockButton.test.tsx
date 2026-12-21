// @vitest-environment jsdom
/**
 * CopyBlockButton — the round "copy to notebook" button on a Scroll-tab
 * exercise: icon only, its name in a hover tooltip, and a click copies the
 * closest cut block.
 */

import '@testing-library/jest-dom'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import enMessages from '../../../../../src/i18n/en.json'
import { I18nProvider } from '@/ui/web/providers/I18n'
import {
  BlockCopyContext,
  CUT_BLOCK_ATTR,
  CopyBlockButton,
} from '@/ui/web/notebook/RegionCut/CopyBlockButton'

afterEach(cleanup)

const label = enMessages.courses.lessonNotebook.copyToNotebook

function renderInBlock(copyBlock = vi.fn().mockResolvedValue(undefined)) {
  render(
    <I18nProvider locale="en" messages={enMessages}>
      <BlockCopyContext.Provider value={{ busy: false, copyBlock }}>
        <section {...{ [CUT_BLOCK_ATTR]: '' }} data-testid="block">
          <p>Exercise 1</p>
          <CopyBlockButton />
        </section>
      </BlockCopyContext.Provider>
    </I18nProvider>,
  )
  return copyBlock
}

describe('CopyBlockButton', () => {
  it('is an icon-only button named "copy to notebook"', () => {
    renderInBlock()
    const button = screen.getByRole('button', { name: label })
    expect(button).toHaveClass('rounded-full')
    expect(button).not.toHaveTextContent(label)
    expect(button).not.toHaveAttribute('title')
  })

  it('shows its name in a tooltip on keyboard focus', async () => {
    renderInBlock()
    fireEvent.focus(screen.getByRole('button', { name: label }))
    expect(await screen.findByRole('tooltip')).toHaveTextContent(label)
  })

  it('copies the closest cut block', () => {
    const copyBlock = renderInBlock()
    fireEvent.click(screen.getByRole('button', { name: label }))
    expect(copyBlock).toHaveBeenCalledWith(screen.getByTestId('block'))
  })
})
