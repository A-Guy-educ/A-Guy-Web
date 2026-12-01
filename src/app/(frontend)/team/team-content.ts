/**
 * @fileType data
 * @domain marketing
 * @ai-summary Entry point for the /team page content. Holds what is the same
 * in every language — team, card order, mono tag, photo, links — and merges it
 * with the Hebrew or English text (team-text-he.ts / team-text-en.ts) for the
 * visitor's locale, grouped into one section per team. Photos live in
 * `public/team/`; links are optional and only the ones filled in are shown.
 */
import type { Locale } from '@/i18n/config'

import { TEAM_TEXT_EN } from './team-text-en'
import { TEAM_TEXT_HE } from './team-text-he'
import type { TeamId, TeamMemberProfile, TeamPageCopy, TeamSection, TeamText } from './team_types'

const TEAM_TEXT: Record<Locale, TeamText> = { he: TEAM_TEXT_HE, en: TEAM_TEXT_EN }

const TEAM_ORDER: readonly TeamId[] = ['pedagogy', 'development']

const TEAM_MEMBER_PROFILES: readonly TeamMemberProfile[] = [
  {
    id: 'guy',
    team: 'pedagogy',
    code: '01 // CEO & PEDAGOGY',
    image: '/team/guy.webp',
    links: {},
  },
  {
    id: 'itay',
    team: 'pedagogy',
    code: '02 // SCHOOL RELATIONS',
    image: '/team/itay.webp',
    links: {},
  },
  {
    id: 'yair',
    team: 'pedagogy',
    code: '03 // PEDAGOGY ADVISOR',
    image: '/team/yair.webp',
    links: {},
  },
  { id: 'shai', team: 'development', code: '04 // VP R&D', image: '/team/shai.webp', links: {} },
]

export function getTeamPageContent(locale: Locale): {
  copy: TeamPageCopy
  sections: TeamSection[]
} {
  const text = TEAM_TEXT[locale]
  return {
    copy: text.copy,
    sections: TEAM_ORDER.map((team) => ({
      id: team,
      title: text.copy.teams[team],
      members: TEAM_MEMBER_PROFILES.filter((profile) => profile.team === team).map((profile) => ({
        ...profile,
        ...text.members[profile.id],
      })),
    })),
  }
}
