/**
 * The independence levels a student keeps, one per kind of block: dynamic
 * equations (1 choose a move … 4 write it all) and algebra techniques
 * (1 choose … 3 write the line).
 */
import type { IndependenceLevel } from '@/infra/math/equation/equation_independence'

export const INDEPENDENCE_KINDS = ['equation', 'algebra'] as const

export type IndependenceKind = (typeof INDEPENDENCE_KINDS)[number]

/** Each kind's highest level. */
export const INDEPENDENCE_TOP: Record<IndependenceKind, IndependenceLevel> = {
  equation: 4,
  algebra: 3,
}
