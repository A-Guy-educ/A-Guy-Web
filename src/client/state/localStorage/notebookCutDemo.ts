/**
 * Whether a student asked not to see a notebook cut demo again. SSR-safe.
 *
 * One flag per demo (`media`: cutting from a PDF or image, `scroll`: the copy
 * buttons on the rendered worksheet). The key prefix is listed in
 * USER_SCOPED_KEY_PREFIXES, so on a shared school computer the next student
 * still gets the demo.
 */

export type NotebookCutDemoKind = 'media' | 'scroll'

export const NOTEBOOK_CUT_DEMO_OFF_KEY_PREFIX = 'a-guy:notebook-cut-demo-off:'

/** False when storage is unreadable: the demo shows, and "don't show again" just won't stick. */
export function isNotebookCutDemoOff(kind: NotebookCutDemoKind): boolean {
  if (typeof window === 'undefined') return false
  try {
    return localStorage.getItem(`${NOTEBOOK_CUT_DEMO_OFF_KEY_PREFIX}${kind}`) === '1'
  } catch {
    return false
  }
}

export function turnOffNotebookCutDemo(kind: NotebookCutDemoKind): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(`${NOTEBOOK_CUT_DEMO_OFF_KEY_PREFIX}${kind}`, '1')
  } catch {
    // Full or blocked storage: the demo comes back next visit, nothing worse.
  }
}
