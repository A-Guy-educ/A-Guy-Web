/**
 * @fileType data
 * @domain marketing
 * @ai-summary English text for the /team page: header copy and each member's
 * name, role, bios, quote and focus areas. Keep in step with team-text-he.ts.
 */
import type { TeamText } from './team_types'

export const TEAM_TEXT_EN: TeamText = {
  copy: {
    metaTitle: 'Our Team',
    metaDescription:
      'Meet the A-Guy team — the mix of technology expertise and teaching vision behind the platform.',
    badge: 'CORE_TEAM // EDTECH & INNOVATION',
    titleLead: 'The minds leading',
    titleHighlight: 'the tech revolution',
    intro:
      'Our team combines deep technical expertise with a forward-looking teaching vision to build the next generation of learning and innovation.',
    hint: 'Click any team member to see their full profile and focus areas.',
    gridLabel: 'Team members',
    profileCta: 'Profile',
    focusAreasLabel: 'Focus areas',
    linksLabel: 'Get in touch:',
    emailLabel: 'Email',
  },
  members: {
    guy: {
      name: 'Guy Koren',
      role: 'Founder, CEO & Head of Pedagogy',
      shortBio:
        'Leads the strategic and teaching vision of the venture. Combines deep experience driving innovation in education with a modern view of technology, to bring fresh, relevant learning to the next generation.',
      fullBio:
        'Guy heads the venture and connects the world of teaching content with advanced technology. Drawing on years of leading groundbreaking education initiatives, he drives the development of our teaching methods and makes sure every tech tool serves a clear, measurable learning goal.',
      quote:
        '“Real educational technology is measured by its ability to spark curiosity and give every learner the tools to shape the future.”',
      focusAreas: [
        'Strategy & innovation',
        'Digital pedagogy',
        'Vision & leadership',
        'Organizational management',
      ],
    },
    itay: {
      name: 'Itay Ben Nevet',
      role: 'School Relations Coordinator',
      shortBio:
        'Owns the day-to-day connection between our technology and the schools that use it. Supports principals, teaching staff and schools through rollout, training and one-on-one guidance so it works in the classroom.',
      fullBio:
        'Itay is the main bridge between our development team and the schools in the field. He works closely with principals, IT coordinators and teachers, runs training workshops, and makes sure the move to new digital tools is smooth, personal and effective.',
      quote:
        '“A tech system succeeds when it truly listens to what teachers and students need in the classroom.”',
      focusAreas: [
        'Classroom rollout',
        'Teacher support',
        'School & community relations',
        'Training & coaching',
      ],
    },
    shai: {
      name: 'Shai Beckman',
      role: 'Head of Development',
      shortBio:
        'Leads the technical architecture and end-to-end product development. Specializes in building scalable systems, smart user experiences, and bringing advanced AI tools into the learning environment.',
      fullBio:
        'Shai runs the development and engineering behind the platform. With expertise in modern cloud systems and AI models, he turns complex ideas into fast, intuitive and reliable products built to the highest standards.',
      quote:
        '“Great software engineering turns complex processes into a natural, fast and smart experience.”',
      focusAreas: [
        'Software architecture',
        'Full-stack development',
        'AI integration',
        'Performance & scale',
      ],
    },
    yair: {
      name: 'Yair Cohen',
      role: 'Technology Advisor',
      shortBio:
        'Guides the team on strategic technology decisions, infrastructure choices and information security. Brings a broad systems view and deep experience from the high-tech and innovation world.',
      fullBio:
        'Yair advises management and the development team at critical technology crossroads. With extensive high-tech experience, he helps shape the technology roadmap, choose advanced cloud architectures, and adopt strict security and privacy standards.',
      quote:
        '“The right infrastructure choices today are the key to flexibility, security and fast product growth tomorrow.”',
      focusAreas: [
        'Strategic consulting',
        'Infrastructure & cloud',
        'Tech innovation',
        'Information security',
      ],
    },
  },
}
