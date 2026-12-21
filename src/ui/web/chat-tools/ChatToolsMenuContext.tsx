'use client'

import { createContext, useContext } from 'react'

import { useTranslations } from '@/ui/web/providers/I18n'
import type { MathPickerEntry } from '@/ui/web/shared/MathInput/MathPicker'
import { CHAT_TOOL_ICONS } from './ChatToolRail'
import type { ChatToolId } from './types'

interface ChatToolsMenu {
  /** The study tools, without the chat itself (see `getChatToolShortcuts`). */
  tools: ChatToolId[]
  onSelect: (tool: ChatToolId) => void
  /** Also list them in the chat's "+" menu — on mobile, which has no tool rail. */
  inPlusMenu: boolean
}

const ChatToolsMenuContext = createContext<ChatToolsMenu | null>(null)

/**
 * The workspace hands its tools to the chat: for the opening message's
 * shortcuts, and on mobile for the "+" menu.
 */
export const ChatToolsMenuProvider = ChatToolsMenuContext.Provider

/** The tools the chat links to; null outside a workspace. */
export function useChatToolShortcuts(): ChatToolsMenu | null {
  return useContext(ChatToolsMenuContext)
}

/** The "+" menu entries for the surrounding workspace's tools; empty outside one or beside a rail. */
export function useChatToolsMenuEntries(): MathPickerEntry[] {
  const menu = useContext(ChatToolsMenuContext)
  const t = useTranslations('courses.chatTools')
  if (!menu?.inPlusMenu) return []
  return menu.tools.map((tool) => {
    const Icon = CHAT_TOOL_ICONS[tool]
    return {
      key: tool,
      label: t(tool),
      symbol: <Icon className="h-4 w-4" />,
      onClick: () => menu.onSelect(tool),
    }
  })
}
