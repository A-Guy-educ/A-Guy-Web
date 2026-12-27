/**
 * @fileType hook
 * @domain classroom
 * @pattern optimistic-switch
 * @ai-summary The course page's class / solo switch: starts from the mode the server rendered the page in, saves through `/api/learning-mode`, then re-renders the page, which the server builds by mode. Switching to class lands on the class's course page.
 *
 * Gotcha: the pick shows at once and rolls back when the save fails; `switchTo` resolves false then so the caller can say so.
 */

'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'

import type { LearningMode } from '@/infra/learning-state/learning-mode'

interface UseLearningModeReturn {
  mode: LearningMode
  switchTo: (next: LearningMode) => Promise<boolean>
  isSaving: boolean
}

async function saveLearningMode(mode: LearningMode): Promise<string | null> {
  const response = await fetch('/api/learning-mode', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode }),
  })
  if (!response.ok) throw new Error(`Saving the learning mode failed (${response.status})`)
  const data = (await response.json()) as { courseHref?: string | null }
  return data.courseHref ?? null
}

export function useLearningMode(initialMode: LearningMode): UseLearningModeReturn {
  const router = useRouter()
  const pathname = usePathname()
  const [picked, setPicked] = useState<LearningMode | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const mode = picked ?? initialMode

  const switchTo = async (next: LearningMode): Promise<boolean> => {
    if (next === mode || isSaving) return true
    setPicked(next)
    setIsSaving(true)
    try {
      const courseHref = await saveLearningMode(next)
      if (courseHref && courseHref !== pathname) router.push(courseHref)
      else router.refresh()
      return true
    } catch {
      setPicked(mode)
      return false
    } finally {
      setIsSaving(false)
    }
  }

  return { mode, switchTo, isSaving }
}
