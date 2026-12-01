/**
 * @fileType types
 * @domain marketing
 * @ai-summary Types for the /team page: the language-neutral member profile
 * (order, tag, photo, links), the per-language text, and the merged member
 * the components render.
 */

export type TeamMemberId = 'guy' | 'itay' | 'shai' | 'yair'

/** The page is split into one section per team, in this order. */
export type TeamId = 'pedagogy' | 'development'

export interface TeamMemberLinks {
  linkedin?: string
  github?: string
  email?: string
}

/** Same in every language. */
export interface TeamMemberProfile {
  id: TeamMemberId
  team: TeamId
  /** Short mono tag shown above the avatar, e.g. "01 // CEO & PEDAGOGY". */
  code: string
  /** Path under `public/`, e.g. '/team/guy.webp'. Initials render when unset. */
  image?: string
  links: TeamMemberLinks
}

/** Everything after `role` is optional: the card and dialog skip what's missing. */
export interface TeamMemberText {
  name: string
  role: string
  shortBio?: string
  /** Shown in the profile dialog; falls back to `shortBio`. */
  fullBio?: string
  quote?: string
  focusAreas?: readonly string[]
}

export type TeamMember = TeamMemberProfile & TeamMemberText

export interface TeamSection {
  id: TeamId
  title: string
  members: TeamMember[]
}

export interface TeamPageCopy {
  metaTitle: string
  metaDescription: string
  badge: string
  titleLead: string
  titleHighlight: string
  intro: string
  hint: string
  /** Section titles. */
  teams: Record<TeamId, string>
  profileCta: string
  focusAreasLabel: string
  linksLabel: string
  emailLabel: string
}

export interface TeamText {
  copy: TeamPageCopy
  members: Record<TeamMemberId, TeamMemberText>
}
