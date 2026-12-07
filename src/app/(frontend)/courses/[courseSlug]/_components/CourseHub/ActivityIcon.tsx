/**
 * An activity's icon on its tinted square, in the activity's fixed color
 * (the `kind-<activity>` class; see private-lesson-today.css).
 *
 * @fileType component
 * @domain frontend
 */
import type { ReactNode } from 'react'

import type { Activity } from './courseHubTypes'

const PATHS: Record<Activity, ReactNode> = {
  learn: <path d="M12 6C8 3 5 3 2 4v14c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-6-1-10 2v14" />,
  practice: <path d="m4 17 12-12 3 3L7 20H4v-3Zm10-10 3 3M4 20h16" />,
  exam: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="m8 12 2 2 5-5M8 17h7" />
    </>
  ),
  homework: (
    <>
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M8 9h4M8 13h4M8 17h7" />
      <path d="m15 11 6-6-2-2-6 6-.5 2.5z" />
    </>
  ),
}

export function ActivityIcon({ activity }: { activity: Activity }) {
  return (
    <span className={`kind-icon kind-${activity}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" className="pl-icon">
        {PATHS[activity]}
      </svg>
    </span>
  )
}

/** The small "‹" at the end of a row; points the reading direction's way. */
export function RowChevron() {
  return (
    <svg viewBox="0 0 24 24" className="pl-icon row-chevron" aria-hidden="true">
      <path d="m15 6-6 6 6 6" />
    </svg>
  )
}
