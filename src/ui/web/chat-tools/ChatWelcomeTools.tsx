'use client'

import { useTranslations } from '@/ui/web/providers/I18n'
import { CHAT_TOOL_ICONS } from './ChatToolRail'
import { useChatToolShortcuts } from './ChatToolsMenuContext'

/**
 * Shortcuts under the chat's opening message to the workspace's study tools
 * (solutions, calculator, formula sheet), so a student finds them without
 * hunting for the rail. Renders nothing outside a lesson workspace.
 */
export function ChatWelcomeTools() {
  const shortcuts = useChatToolShortcuts()
  const t = useTranslations('courses.chatTools')
  if (!shortcuts || shortcuts.tools.length === 0) return null

  return (
    <div
      role="group"
      aria-label={t('railLabel')}
      className="mt-3 flex flex-wrap gap-content-gap-xs border-t border-border pt-3"
    >
      {shortcuts.tools.map((tool) => {
        const Icon = CHAT_TOOL_ICONS[tool]
        return (
          <button
            key={tool}
            type="button"
            onClick={() => shortcuts.onSelect(tool)}
            className="flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1.5 font-sans text-body-xs text-foreground transition-colors duration-normal hover:border-primary/25 hover:bg-primary/10 hover:text-primary"
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
            {t(tool)}
          </button>
        )
      })}
    </div>
  )
}
