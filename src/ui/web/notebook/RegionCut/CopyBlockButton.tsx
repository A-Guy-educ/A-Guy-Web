'use client'

/**
 * CopyBlockButton
 *
 * "Copy to notebook" on one block of a rendered worksheet: a whole exercise in
 * the Scroll tab, or (`compact`, smaller) one of its sections, since a whole
 * exercise can be long. A round icon button whose name shows on hover. The
 * lesson notebook pane provides the copy through context, so outside a pane
 * (signed-out students) the button does not render. The block is the button's
 * closest `[data-cut-block]`; the button itself is kept out of the image.
 */

import { Copy, Loader2 } from 'lucide-react'
import { createContext, useContext, useState } from 'react'

import { cn } from '@/infra/utils/ui'
import { HoverLabel } from '@/ui/web/components/tooltip'
import { useTranslations } from '@/ui/web/providers/I18n'
import { CUT_IGNORE_ATTR } from './dom-region-capture'

/** Marks a worksheet block that the copy button copies as a whole. */
export const CUT_BLOCK_ATTR = 'data-cut-block'

interface BlockCopy {
  busy: boolean
  copyBlock: (block: HTMLElement) => Promise<void>
}

export const BlockCopyContext = createContext<BlockCopy | null>(null)

interface CopyBlockButtonProps {
  /** Smaller, for the per-section button. */
  compact?: boolean
  className?: string
}

export function CopyBlockButton({ compact = false, className }: CopyBlockButtonProps) {
  const t = useTranslations('courses.lessonNotebook')
  const blockCopy = useContext(BlockCopyContext)
  const [copying, setCopying] = useState(false)

  if (!blockCopy) return null

  const copy = (button: HTMLElement) => {
    const block = button.closest<HTMLElement>(`[${CUT_BLOCK_ATTR}]`)
    if (!block) return
    setCopying(true)
    blockCopy.copyBlock(block).finally(() => setCopying(false))
  }
  const label = compact ? t('copySectionToNotebook') : t('copyToNotebook')
  const iconClass = compact ? 'h-3.5 w-3.5' : 'h-4 w-4'

  return (
    <HoverLabel label={label}>
      <button
        type="button"
        {...{ [CUT_IGNORE_ATTR]: '' }}
        aria-label={label}
        disabled={blockCopy.busy}
        onClick={(e) => copy(e.currentTarget)}
        className={cn(
          'flex shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-elevation-1 hover:bg-primary hover:text-primary-foreground hover:border-primary disabled:opacity-60 disabled:pointer-events-none transition-colors duration-normal print:hidden',
          compact ? 'h-7 w-7' : 'h-9 w-9',
          className,
        )}
      >
        {copying ? (
          <Loader2 className={cn(iconClass, 'animate-spin')} />
        ) : (
          <Copy className={iconClass} />
        )}
      </button>
    </HoverLabel>
  )
}
