/**
 * @fileType component
 * @domain marketing
 * @ai-summary Full-profile dialog for a team member: avatar, tags, full bio,
 * quote, focus areas and links. Takes the page's dir/lang explicitly because
 * the dialog portals out of the page's <main>.
 */
'use client'

import type { Direction, Locale } from '@/i18n/config'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/ui/web/components/dialog'

import type { TeamMember, TeamPageCopy } from '../team_types'
import { TeamAvatar } from './TeamAvatar'
import { TeamCodeTag, TeamRoleTag } from './TeamMemberTags'
import { hasTeamMemberLinks, TeamSocialLinks } from './TeamSocialLinks'

interface TeamMemberDialogProps {
  member: TeamMember | null
  copy: TeamPageCopy
  dir: Direction
  lang: Locale
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TeamMemberDialog({
  member,
  copy,
  dir,
  lang,
  open,
  onOpenChange,
}: TeamMemberDialogProps) {
  const bio = member?.fullBio ?? member?.shortBio
  const focusAreas = member?.focusAreas ?? []

  return (
    <Dialog open={open && member !== null} onOpenChange={onOpenChange}>
      {member ? (
        <DialogContent
          dir={dir}
          lang={lang}
          // No bio means no DialogDescription; tell Radix not to expect one.
          {...(bio ? {} : { 'aria-describedby': undefined })}
          data-testid="team-member-dialog"
          className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-3xl sm:rounded-3xl sm:p-9"
        >
          <DialogHeader className="flex-col items-center gap-content-gap-lg space-y-0 text-center sm:flex-row sm:text-start">
            <TeamAvatar name={member.name} image={member.image} size="dialog" />
            <div className="flex-1">
              <div className="mb-2.5 flex flex-wrap items-center justify-center gap-content-gap-xs sm:justify-start">
                <TeamCodeTag code={member.code} />
                <TeamRoleTag role={member.role} />
              </div>
              {/* Size only: `cn` reads `text-display-sm` as a colour, so adding a
                  colour class here would drop the size. */}
              <DialogTitle className="text-display-sm">{member.name}</DialogTitle>
            </div>
          </DialogHeader>

          {bio ? <DialogDescription className="leading-relaxed">{bio}</DialogDescription> : null}

          {member.quote ? (
            <blockquote className="rounded-2xl border-s-2 border-primary bg-muted/40 px-5 py-3 text-body-sm italic leading-relaxed text-foreground">
              {member.quote}
            </blockquote>
          ) : null}

          {focusAreas.length > 0 ? (
            <div>
              <h3 className="mb-3 text-body-xs font-medium text-muted-foreground">
                {copy.focusAreasLabel}
              </h3>
              <ul className="flex flex-wrap gap-content-gap-xs">
                {focusAreas.map((area) => (
                  <li
                    key={area}
                    className="rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-body-xs font-medium text-primary-text"
                  >
                    {area}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {hasTeamMemberLinks(member) ? (
            <div className="flex items-center justify-between border-t border-border pt-5">
              <span className="text-body-xs text-muted-foreground">{copy.linksLabel}</span>
              <TeamSocialLinks member={member} emailLabel={copy.emailLabel} />
            </div>
          ) : null}
        </DialogContent>
      ) : null}
    </Dialog>
  )
}
