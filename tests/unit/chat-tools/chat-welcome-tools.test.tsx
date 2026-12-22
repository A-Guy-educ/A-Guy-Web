// @vitest-environment jsdom
/**
 * The chat's opening message links to the workspace's study tools, and the
 * same context only feeds the "+" menu where there is no rail (mobile).
 */

import '@testing-library/jest-dom'
import { cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import enMessages from '../../../src/i18n/en.json'
import { I18nProvider } from '@/ui/web/providers/I18n'
import { ChatWelcomeTools } from '@/ui/web/chat-tools/ChatWelcomeTools'
import {
  ChatToolsMenuProvider,
  useChatToolsMenuEntries,
} from '@/ui/web/chat-tools/ChatToolsMenuContext'
import type { ChatToolId } from '@/ui/web/chat-tools/types'

afterEach(cleanup)

const labels = enMessages.courses.chatTools

function wrapper(
  value: { tools: ChatToolId[]; inPlusMenu: boolean; onSelect?: () => void } | null,
) {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <I18nProvider locale="en" messages={enMessages}>
      <ChatToolsMenuProvider value={value && { onSelect: vi.fn(), ...value }}>
        {children}
      </ChatToolsMenuProvider>
    </I18nProvider>
  )
  return Wrapper
}

describe('ChatWelcomeTools', () => {
  it('opens a tool from its shortcut', () => {
    const onSelect = vi.fn()
    const Wrapper = wrapper({ tools: ['answers', 'calculator'], inPlusMenu: false, onSelect })
    render(<ChatWelcomeTools />, { wrapper: Wrapper })

    expect(screen.getByRole('button', { name: labels.answers })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: labels.calculator }))
    expect(onSelect).toHaveBeenCalledWith('calculator')
  })

  it('renders nothing outside a workspace', () => {
    const { container } = render(<ChatWelcomeTools />, { wrapper: wrapper(null) })
    expect(container).toBeEmptyDOMElement()
  })
})

describe('useChatToolsMenuEntries', () => {
  it('lists the tools in the "+" menu only where there is no rail', () => {
    const tools: ChatToolId[] = ['answers', 'calculator']
    const desktop = renderHook(useChatToolsMenuEntries, {
      wrapper: wrapper({ tools, inPlusMenu: false }),
    })
    const mobile = renderHook(useChatToolsMenuEntries, {
      wrapper: wrapper({ tools, inPlusMenu: true }),
    })
    expect(desktop.result.current).toEqual([])
    expect(mobile.result.current.map((entry) => entry.key)).toEqual(tools)
  })
})
