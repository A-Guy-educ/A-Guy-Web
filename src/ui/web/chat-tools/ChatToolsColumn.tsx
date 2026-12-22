'use client'

import type { ReactNode } from 'react'

import { cn } from '@/infra/utils/ui'
import { useTranslations } from '@/ui/web/providers/I18n'
import { ChatCollapseButton, ChatToolRail } from './ChatToolRail'
import { ChatToolPanel } from './ChatToolPanel'
import { ChatToolsMenuProvider } from './ChatToolsMenuContext'
import { getChatToolShortcuts, getChatTools } from './getChatTools'
import type { ChatToolsOptions } from './types'
import type { ChatToolsState } from './useChatTools'

interface ChatToolsColumnProps {
  options: ChatToolsOptions
  state: ChatToolsState
  rtl: boolean
  /** The chat itself. Stays mounted (hidden) while a tool is open or the column is collapsed. */
  children: ReactNode
}

/**
 * Who the student is talking to, in place of a "Chat" title. The column can
 * be dragged narrow, so the role and then the name step aside for the tools
 * (the name stays for screen readers); the header is the `@container`.
 */
function ChatAssistantTitle() {
  const t = useTranslations('courses.chatTools')
  return (
    <div className="flex min-w-0 items-center gap-content-gap-xs">
      <span
        aria-hidden
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-body-sm font-bold text-primary-foreground"
      >
        {t('assistantName').charAt(0)}
      </span>
      <div className="min-w-0 leading-tight">
        <h2 className="sr-only truncate text-body-sm font-semibold text-foreground @min-[21rem]:not-sr-only">
          {t('assistantName')}
        </h2>
        <p className="hidden truncate text-body-xs text-muted-foreground @min-[25rem]:block">
          {t('assistantRole')}
        </p>
      </div>
    </div>
  )
}

/**
 * Desktop chat column with a tool rail in its header. Tools take over the
 * column instead of covering the material; collapsed, the column shrinks to
 * the vertical rail. The element order is fixed so the chat never remounts.
 * The chat's opening message also links to the tools (`ChatWelcomeTools`);
 * the "+" menu leaves them out, since the rail is right there.
 */
export function ChatToolsColumn({ options, state, rtl, children }: ChatToolsColumnProps) {
  const t = useTranslations('courses.chatTools')
  const { activeTool, collapsed, selectTool, toggleCollapsed } = state

  const tools = getChatTools(options)
  // A tool can disappear (e.g. switching to a video file drops the sheet).
  const shownTool = tools.includes(activeTool) ? activeTool : 'chat'
  const showChat = !collapsed && shownTool === 'chat'

  return (
    <ChatToolsMenuProvider
      value={{ tools: getChatToolShortcuts(options), onSelect: selectTool, inPlusMenu: false }}
    >
      <div className="flex h-full min-h-0 flex-col bg-background">
        {collapsed ? (
          <ChatToolRail
            tools={tools}
            activeTool={shownTool}
            collapsed
            rtl={rtl}
            onSelect={selectTool}
            onToggleCollapsed={toggleCollapsed}
          />
        ) : (
          <div className="@container flex h-14 shrink-0 items-center gap-content-gap-xs border-b border-border bg-card px-2.5">
            {shownTool === 'chat' ? (
              <ChatAssistantTitle />
            ) : (
              <h2 className="truncate text-body-sm font-semibold text-foreground">
                {t(shownTool)}
              </h2>
            )}
            <ChatToolRail
              tools={tools}
              activeTool={shownTool}
              collapsed={false}
              rtl={rtl}
              onSelect={selectTool}
              onToggleCollapsed={toggleCollapsed}
            />
            <ChatCollapseButton collapsed={false} rtl={rtl} onToggle={toggleCollapsed} />
          </div>
        )}

        <div className={cn('min-h-0 flex-1 flex-col', showChat ? 'flex' : 'hidden')}>
          {children}
        </div>

        {!collapsed && (
          <ChatToolPanel
            tool={shownTool}
            options={options}
            onBackToChat={() => selectTool('chat')}
          />
        )}
      </div>
    </ChatToolsMenuProvider>
  )
}
