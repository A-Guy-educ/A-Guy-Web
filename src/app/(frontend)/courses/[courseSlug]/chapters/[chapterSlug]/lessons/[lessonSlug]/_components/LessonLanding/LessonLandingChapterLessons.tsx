'use client'

import { SystemLink } from '@/infra/loading/components/SystemLink'
import type { ChapterLessonLink } from '@/lib/lessons/chapterLessonLinks'
import { useTranslations } from '@/ui/web/providers/I18n'

import { LessonLandingSection } from './LessonLandingSection'

interface LessonLandingChapterLessonsProps {
  lessons: ChapterLessonLink[]
}

export function LessonLandingChapterLessons({ lessons }: LessonLandingChapterLessonsProps) {
  const t = useTranslations('courses')
  if (lessons.length === 0) return null

  return (
    <LessonLandingSection
      id="chapter-lessons"
      title={t('lessonLandingChapterTitle')}
      subtitle={t('lessonLandingChapterSubtitle')}
    >
      <ul className="grid gap-content-gap-xs sm:grid-cols-2">
        {lessons.map((lesson) => (
          // The size sits here because SystemLink's cn() drops it next to a text colour.
          <li key={lesson.id} className="text-body-md">
            {/* Not prefetched: each one would load that lesson's exercises on the server. */}
            <SystemLink
              href={lesson.href}
              prefetch={false}
              className="block h-full rounded-xl border border-border bg-card px-4 py-3 font-medium text-foreground hover:border-primary hover:text-primary"
            >
              {lesson.title}
            </SystemLink>
          </li>
        ))}
      </ul>
    </LessonLandingSection>
  )
}
