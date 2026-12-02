/**
 * The student's Ask rooms for one course, newest first: the chats the Ask
 * page's room grid lists, for the homework screen to reopen. Rooms nobody
 * wrote in (a handoff the student walked away from) are left out. Signed-out
 * visitors have no rooms, so nothing is fetched for them.
 *
 * @fileType hook
 * @domain frontend
 */
'use client'

import { useEffect, useState } from 'react'

import { logger } from '@/infra/utils/logger'

export interface RecentAskChat {
  id: string
  contextKey: string
  title: string
  lastMessageAt: string
  messageCount: number
}

/** Plenty for "show all"; each room is read in full on the server. */
const MAX_CHATS = 50

export function useRecentAskChats(courseId: string, enabled: boolean): RecentAskChat[] {
  const [chats, setChats] = useState<RecentAskChat[]>([])

  useEffect(() => {
    if (!enabled || !courseId) return
    const controller = new AbortController()
    const params = new URLSearchParams({
      contextKeyPrefix: `ask:${courseId}`,
      limit: String(MAX_CHATS),
    })

    async function load() {
      try {
        const res = await fetch(`/api/conversations/by-context?${params}`, {
          credentials: 'include',
          signal: controller.signal,
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = (await res.json()) as { conversations?: RecentAskChat[] }
        setChats((data.conversations ?? []).filter((chat) => chat.messageCount > 0))
      } catch (error) {
        if (controller.signal.aborted) return
        const err = error instanceof Error ? error : new Error('Unknown error')
        logger.error({ err, courseId }, 'Failed to load recent Ask chats')
      }
    }

    void load()
    return () => controller.abort()
  }, [courseId, enabled])

  return chats
}
