'use client'

import {
  Calculator,
  FileText,
  Lightbulb,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Sigma,
  type LucideIcon,
} from 'lucide-react'

import { cn } from '@/infra/utils/ui'
import { HoverLabel } from '@/ui/web/components/tooltip'
import { useTranslations } from '@/ui/web/providers/I18n'
import type { ChatToolId } from './types'

export const CHAT_TOOL_ICONS: Record<ChatToolId, LucideIcon> = {
  chat: MessageSquareText,
  answers: Lightbulb,
  formulas: Sigma,
  calculator: Calculator,
  sheet: FileText,
}

interface ChatToolRailProps {
  tools: ChatToolId[]
  activeTool: ChatToolId
  /** Collapsed = the vertical strip that replaces the whole chat column. */
  collapsed: boolean
  rtl: boolean
  onSelect: (tool: ChatToolId) => void
  onToggleCollapsed: () => void
}

type TooltipSide = 'top' | 'right' | 'bottom' | 'left'

/**
 * Tooltips open toward the material: below the header row, or beside the
 * collapsed strip, which sits at the inline end.
 */
function tooltipSide(collapsed: boolean, rtl: boolean): TooltipSide {
  if (!collapsed) return 'bottom'
  return rtl ? 'right' : 'left'
}

/** Collapse / expand button. The chat sits at the inline end, so the panel icon mirrors with direction. */
export function ChatCollapseButton({
  collapsed,
  rtl,
  onToggle,
}: {
  collapsed: boolean
  rtl: boolean
  onToggle: () => void
}) {
  const t = useTranslations('courses')
  const label = collapsed ? t('expandChat') : t('collapseChat')
  const Icon = rtl
    ? collapsed
      ? PanelLeftOpen
      : PanelLeftClose
    : collapsed
      ? PanelRightOpen
      : PanelRightClose
  return (
    <HoverLabel label={label} side={tooltipSide(collapsed, rtl)}>
      <button
        type="button"
        onClick={onToggle}
        aria-label={label}
        aria-expanded={!collapsed}
        className={cn(
          'flex shrink-0 items-center justify-center text-muted-foreground transition-colors duration-normal hover:bg-primary/10 hover:text-primary',
          collapsed
            ? 'h-9 w-9 rounded-full border border-border bg-muted/60'
            : 'h-8 w-8 rounded-lg',
        )}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
      </button>
    </HoverLabel>
  )
}

/** The tools as one group (a pill), each named on hover. */
export function ChatToolRail({
  tools,
  activeTool,
  collapsed,
  rtl,
  onSelect,
  onToggleCollapsed,
}: ChatToolRailProps) {
  const t = useTranslations('courses.chatTools')
  const side = tooltipSide(collapsed, rtl)

  const buttons = tools.map((tool) => {
    const Icon = CHAT_TOOL_ICONS[tool]
    const active = tool === activeTool
    return (
      <HoverLabel key={tool} label={t(tool)} side={side}>
        <button
          type="button"
          onClick={() => onSelect(tool)}
          aria-label={t(tool)}
          aria-pressed={active}
          className={cn(
            'flex shrink-0 items-center justify-center rounded-full border transition-colors duration-normal',
            collapsed ? 'h-9 w-9' : 'h-8 w-8',
            active
              ? 'border-primary/25 bg-primary/10 text-primary'
              : 'border-transparent text-muted-foreground hover:bg-card hover:text-primary',
          )}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </button>
      </HoverLabel>
    )
  })
  const group = 'flex items-center gap-0.5 rounded-full border border-border bg-muted/60 p-0.5'

  if (collapsed) {
    return (
      <div className="flex h-full w-full flex-col items-center gap-3 bg-card px-1 py-3">
        <ChatCollapseButton collapsed rtl={rtl} onToggle={onToggleCollapsed} />
        <nav aria-label={t('railLabel')} className={cn(group, 'flex-col')}>
          {buttons}
        </nav>
      </div>
    )
  }

  return (
    <nav aria-label={t('railLabel')} className={cn(group, 'ms-auto')}>
      {buttons}
    </nav>
  )
}
