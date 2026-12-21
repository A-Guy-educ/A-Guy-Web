import { splitExplanationBullets } from '@/lib/lessons/splitExplanationBullets'

import type { ChatToolId, ChatToolsOptions } from './types'

/** The tools a lesson view offers, in rail order. */
export function getChatTools(options: ChatToolsOptions): ChatToolId[] {
  const hasFormulas =
    Boolean(options.formulaSheet) || splitExplanationBullets(options.formulas).length > 0
  return [
    'chat',
    'answers',
    'calculator',
    ...(hasFormulas ? (['formulas'] as const) : []),
    ...(options.sheetPreview ? (['sheet'] as const) : []),
  ]
}

/**
 * The study tools offered outside the rail — under the chat's opening message,
 * and in mobile's "+" menu. Not the chat itself, nor the miniature sheet: the
 * material it shrinks is already on screen (on mobile, one tap away).
 */
export function getChatToolShortcuts(options: ChatToolsOptions): ChatToolId[] {
  return getChatTools(options).filter((tool) => tool !== 'chat' && tool !== 'sheet')
}
