/**
 * @fileType component
 * @domain marketing
 * @ai-summary Responsive grid of team cards (1 / 2 / 4 columns) plus the
 * profile dialog. Keeps the last opened member mounted while the dialog
 * animates closed so its content doesn't blank out mid-transition.
 */
'use client'

import { useState } from 'react'

import type { Direction, Locale } from '@/i18n/config'

import type { TeamMember, TeamPageCopy } from '../team_types'
import { TeamMemberCard } from './TeamMemberCard'
import { TeamMemberDialog } from './TeamMemberDialog'

interface TeamGridProps {
  members: readonly TeamMember[]
  copy: TeamPageCopy
  /** Passed to the dialog, which portals out of the page's <main>. */
  dir: Direction
  lang: Locale
}

export function TeamGrid({ members, copy, dir, lang }: TeamGridProps) {
  const [activeMember, setActiveMember] = useState<TeamMember | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  const openMember = (member: TeamMember) => {
    setActiveMember(member)
    setIsOpen(true)
  }

  return (
    <>
      <section
        aria-label={copy.gridLabel}
        className="grid grid-cols-1 gap-content-gap-lg sm:grid-cols-2 lg:grid-cols-4"
      >
        {members.map((member) => (
          <TeamMemberCard key={member.id} member={member} copy={copy} onOpen={openMember} />
        ))}
      </section>
      <TeamMemberDialog
        member={activeMember}
        copy={copy}
        dir={dir}
        lang={lang}
        open={isOpen}
        onOpenChange={setIsOpen}
      />
    </>
  )
}
