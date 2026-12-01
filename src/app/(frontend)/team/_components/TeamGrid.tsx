/**
 * @fileType component
 * @domain marketing
 * @ai-summary One titled section of centred team cards per team (pedagogy,
 * development), plus the shared profile dialog. Keeps the last opened member
 * mounted while the dialog animates closed so its content doesn't blank out
 * mid-transition.
 */
'use client'

import { useState } from 'react'

import type { Direction, Locale } from '@/i18n/config'

import type { TeamMember, TeamPageCopy, TeamSection } from '../team_types'
import { TeamMemberCard } from './TeamMemberCard'
import { TeamMemberDialog } from './TeamMemberDialog'

interface TeamGridProps {
  sections: readonly TeamSection[]
  copy: TeamPageCopy
  /** Passed to the dialog, which portals out of the page's <main>. */
  dir: Direction
  lang: Locale
}

export function TeamGrid({ sections, copy, dir, lang }: TeamGridProps) {
  const [activeMember, setActiveMember] = useState<TeamMember | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  const openMember = (member: TeamMember) => {
    setActiveMember(member)
    setIsOpen(true)
  }

  return (
    <div className="flex flex-col gap-section-md">
      {sections.map((section) => (
        <section
          key={section.id}
          aria-labelledby={`team-${section.id}`}
          data-testid={`team-section-${section.id}`}
        >
          <h2
            id={`team-${section.id}`}
            className="mb-6 text-center text-heading-xl text-foreground"
          >
            {section.title}
          </h2>
          <ul className="flex flex-wrap justify-center gap-content-gap-lg">
            {section.members.map((member) => (
              <li key={member.id} className="flex w-full sm:w-80">
                <TeamMemberCard member={member} copy={copy} onOpen={openMember} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <TeamMemberDialog
        member={activeMember}
        copy={copy}
        dir={dir}
        lang={lang}
        open={isOpen}
        onOpenChange={setIsOpen}
      />
    </div>
  )
}
