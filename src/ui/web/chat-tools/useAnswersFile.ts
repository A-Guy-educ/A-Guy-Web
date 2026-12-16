'use client'

import { useEffect, useState } from 'react'

import type { Media } from '@/infra/types/content'

export type AnswersFileState =
  { status: 'loading' } | { status: 'ready'; markdown: string } | { status: 'error' }

type AnswersFileRef = Pick<Media, 'url' | 'updatedAt'>

/**
 * The file's URL with its `updatedAt` appended: the media route caches for a
 * day, so a re-uploaded answers file would otherwise keep serving the old key.
 */
export function answersFileUrl(file: AnswersFileRef): string | null {
  if (!file.url) return null
  if (!file.updatedAt) return file.url
  const separator = file.url.includes('?') ? '&' : '?'
  return `${file.url}${separator}v=${encodeURIComponent(file.updatedAt)}`
}

/** Loads the lesson's markdown answers file (`lesson.answersFile`). */
export function useAnswersFile(file: AnswersFileRef): AnswersFileState {
  const url = answersFileUrl(file)
  const [state, setState] = useState<AnswersFileState>({ status: 'loading' })

  useEffect(() => {
    if (!url) {
      setState({ status: 'error' })
      return
    }
    const controller = new AbortController()
    setState({ status: 'loading' })
    fetch(url, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Answers file request failed (${response.status})`)
        const markdown = await response.text()
        setState({ status: 'ready', markdown })
      })
      .catch(() => {
        // The panel shows the error state; an aborted request belongs to an unmounted panel.
        if (!controller.signal.aborted) setState({ status: 'error' })
      })
    return () => controller.abort()
  }, [url])

  return state
}
