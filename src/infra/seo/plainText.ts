/**
 * Plain text for search snippets, from Admin fields that may hold HTML and
 * `$...$` math.
 *
 * @fileType utility
 * @domain seo
 * @ai-summary Strips HTML tags, entities and LaTeX from Admin copy, and cuts text to a snippet length at a word boundary
 */

const ENTITIES: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
}

/**
 * Real tags only. A looser pattern would also eat an inequality: `a<b` up to
 * the next `>`.
 */
const HTML_TAG =
  /<\/?(?:p|br|div|span|strong|em|b|i|u|s|h[1-6]|ul|ol|li|pre|code|a|img|table|thead|tbody|tr|td|th|sub|sup|blockquote|hr)(?=[\s/>])[^>]*>/gi

/** `x^2-1` over `x+1` has to read `(x^2-1)/(x+1)`; a single term needs no brackets. */
function asOperand(math: string): string {
  return /[+\-±=]/.test(math) ? `(${math.trim()})` : math.trim()
}

/** Applied in order, over and over until nothing changes, so nested groups resolve inside out. */
const LATEX_REPLACEMENTS: Array<[RegExp, (match: string, ...groups: string[]) => string]> = [
  [/\\(?:left|right|displaystyle|text|mathrm)(?![a-z])/gi, () => ''],
  [/\^\s*\{?\s*\\circ(?![a-z])\s*\}?/gi, () => '°'],
  [/([\^_])\s*\{([^{}]*)\}/g, (_, mark, group) => `${mark}${group}`],
  [
    /\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,
    (_, top, bottom) => `${asOperand(top)}/${asOperand(bottom)}`,
  ],
  [/\\sqrt\s*\{([^{}]*)\}/g, (_, root) => `√${asOperand(root)}`],
]

const LATEX_SYMBOLS: Record<string, string> = {
  cdot: '·',
  times: '·',
  le: '≤',
  leq: '≤',
  ge: '≥',
  geq: '≥',
  ne: '≠',
  neq: '≠',
  pm: '±',
  pi: 'π',
  infty: '∞',
  alpha: 'α',
  beta: 'β',
  cdots: '…',
  dots: '…',
  ldots: '…',
}

const MATH_SPAN = /\$+([^$]+)\$+|\\\((.+?)\\\)|\\\[(.+?)\\\]/g

function decodeEntities(value: string): string {
  return value.replace(/&(?:#(\d{1,5})|([a-z]+));/gi, (match, code: string, name: string) =>
    code ? String.fromCodePoint(Number(code)) : (ENTITIES[name.toLowerCase()] ?? match),
  )
}

function latexToText(math: string): string {
  const next = LATEX_REPLACEMENTS.reduce((text, [pattern, to]) => text.replace(pattern, to), math)
  if (next !== math) return latexToText(next)
  // What is left is a symbol, or a function whose name reads fine (sin, ln).
  return next
    .replace(/\\([a-z]+)/gi, (_, name: string) => LATEX_SYMBOLS[name] ?? name)
    .replace(/[\\{}]/g, '')
}

export function toPlainText(value: string | null | undefined): string {
  if (!value) return ''
  return decodeEntities(value.replace(HTML_TAG, ' '))
    .replace(MATH_SPAN, (_, ...groups: string[]) =>
      latexToText(groups.slice(0, 3).find(Boolean) ?? ''),
    )
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Cuts at the last whole word that fits, ending with "…" when anything was cut. */
export function truncateAtWord(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  const cut = text.slice(0, maxLength)
  const lastSpace = cut.lastIndexOf(' ')
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : maxLength - 1).replace(/[\s,.;:–-]+$/, '')}…`
}
