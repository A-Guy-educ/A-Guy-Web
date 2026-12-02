/**
 * "My previous chats" on the homework screen: a row like the exam hub's prep
 * plan, open from the start, with the student's Ask rooms for this course, the
 * five latest first and the rest on request. Each one reopens its room on the
 * Ask page. Nothing shows until there is a room to go back to.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import { useState } from 'react'

import { SystemLink } from '@/infra/loading/components/SystemLink'
import { useLocale, useTranslations } from '@/ui/web/providers/I18n'

import { useRecentAskChats, type RecentAskChat } from './useRecentAskChats'

const VISIBLE_CHATS = 5

interface RecentAskChatsProps {
  courseId: string
  isSignedIn: boolean
}

function askRoomHref(chat: RecentAskChat): string {
  return `/ask?chat=${chat.id}&ctx=${encodeURIComponent(chat.contextKey)}`
}

/** "5.12" in Hebrew, "12/5" in English: the day the chat was last active. */
function shortDay(iso: string, locale: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric' }).format(date)
}

export function RecentAskChats({ courseId, isSignedIn }: RecentAskChatsProps) {
  const t = useTranslations('coursePage.hub.finder')
  const locale = useLocale()
  const chats = useRecentAskChats(courseId, isSignedIn)
  const [showAll, setShowAll] = useState(false)

  if (chats.length === 0) return null
  const visible = showAll ? chats : chats.slice(0, VISIBLE_CHATS)

  return (
    <details className="recent-chats" open>
      <summary>
        <span>
          <strong>{t('recentChats')}</strong>
          <small>{t('recentChatsSub')}</small>
        </span>
      </summary>
      <div className="recent-chats-list">
        {visible.map((chat) => (
          <SystemLink key={chat.id} href={askRoomHref(chat)} className="topic-btn">
            <span className="truncate">{chat.title || t('recentChatUntitled')}</span>
            <span className="topic-count">{shortDay(chat.lastMessageAt, locale)}</span>
          </SystemLink>
        ))}
      </div>
      {!showAll && chats.length > VISIBLE_CHATS && (
        <button type="button" className="recent-chats-more" onClick={() => setShowAll(true)}>
          {t('recentChatsShowAll').replace('{count}', String(chats.length))}
        </button>
      )}
    </details>
  )
}
