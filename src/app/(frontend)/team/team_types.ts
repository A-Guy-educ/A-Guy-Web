/**
 * @fileType types
 * @domain marketing
 * @ai-summary Types for the /team page: the language-neutral member profile
 * (order, tag, photo, links), the per-language text, and the merged member
 * the components render.
 */

export type TeamMemberId = 'guy' | 'itay' | 'shai' | 'yair'

export interface TeamMemberLinks {
  linkedin?: string
  github?: string
  email?: string
}

/** Same in every language. */
export interface TeamMemberProfile {
  id: TeamMemberId
  /** Short mono tag shown above the avatar, e.g. "01 // CEO & PEDAGOGY". */
  code: string
  /** Path under `public/`, e.g. '/team/guy.webp'. Initials render when unset. */
  image?: string
  links: TeamMemberLinks
}

export interface TeamMemberText {
  name: string
  role: string
  shortBio: string
  fullBio: string
  quote: string
  focusAreas: readonly string[]
}

export type TeamMember = TeamMemberProfile & TeamMemberText

export interface TeamPageCopy {
  metaTitle: string
  metaDescription: string
  badge: string
  titleLead: string
  titleHighlight: string
  intro: string
  hint: string
  gridLabel: string
  profileCta: string
  focusAreasLabel: string
  linksLabel: string
  emailLabel: string
}

export interface TeamText {
  copy: TeamPageCopy
  members: Record<TeamMemberId, TeamMemberText>
}
