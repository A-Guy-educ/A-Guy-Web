/**
 * The chapter the student says their class is on, for this course. Read after
 * mount, so the server render and the first client render agree.
 *
 * @fileType hook
 * @domain frontend
 */
'use client'

import { useCallback, useEffect, useState } from 'react'

import {
  type ClassChapterChoice,
  getClassChapter,
  setClassChapter,
} from '@/client/state/localStorage/classChapter'

export function useClassChapter(
  courseId: string,
): [ClassChapterChoice | null, (chapterSlug: string) => void] {
  const [choice, setChoice] = useState<ClassChapterChoice | null>(null)

  useEffect(() => {
    setChoice(getClassChapter(courseId))
  }, [courseId])

  const choose = useCallback(
    (chapterSlug: string) => setChoice(setClassChapter(courseId, chapterSlug)),
    [courseId],
  )

  return [choice, choose]
}
