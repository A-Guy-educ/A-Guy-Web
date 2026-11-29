/**
 * @fileType data
 * @domain marketing
 * @ai-summary Entry point for the /team page content. Holds what is the same
 * in every language — card order, mono tag, photo, links — and merges it with
 * the Hebrew or English text (team-text-he.ts / team-text-en.ts) for the
 * visitor's locale. Photos live in `public/team/`; links are optional and only
 * the ones filled in are shown.
 */
import type { Locale } from '@/i18n/config'

import { TEAM_TEXT_EN } from './team-text-en'
import { TEAM_TEXT_HE } from './team-text-he'
import type { TeamMember, TeamMemberProfile, TeamPageCopy, TeamText } from './team_types'

const TEAM_TEXT: Record<Locale, TeamText> = { he: TEAM_TEXT_HE, en: TEAM_TEXT_EN }

const TEAM_MEMBER_PROFILES: readonly TeamMemberProfile[] = [
  { id: 'guy', code: '01 // CEO & PEDAGOGY', image: '/team/guy.webp', links: {} },
  { id: 'itay', code: '02 // SCHOOL RELATIONS', image: '/team/itay.webp', links: {} },
  { id: 'shai', code: '03 // VP R&D', image: '/team/shai.webp', links: {} },
  { id: 'yair', code: '04 // TECH ADVISOR', image: '/team/yair.webp', links: {} },
]

export function getTeamPageContent(locale: Locale): {
  copy: TeamPageCopy
  members: TeamMember[]
} {
  const text = TEAM_TEXT[locale]
  return {
    copy: text.copy,
    members: TEAM_MEMBER_PROFILES.map((profile) => ({ ...profile, ...text.members[profile.id] })),
  }
}
