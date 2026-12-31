/**
 * Class Progress Component
 *
 * "הכיתה החדשה" for a school student: the class lessons they started, the
 * last opened first, each with how much of it they did, their independence
 * and their score (the numbers their teacher's dashboard shows).
 */

'use client'

import { School } from 'lucide-react'

import { SystemLink } from '@/infra/loading/components/SystemLink'
import { cn } from '@/infra/utils/ui'
import type { LessonType } from '@/server/constants/lesson-types'
import type { StudentClassProgress } from '@/server/services/classroom/student-class-progress-shape'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/web/components/card'
import { useTranslations } from '@/ui/web/providers/I18n'

const KIND_TEXT: Record<LessonType, string> = {
  learning: 'text-activity-learn',
  practice: 'text-activity-practice',
  exam: 'text-activity-exam',
}

const percentText = (value: number | null) => (value === null ? '—' : `${value}%`)

interface ClassProgressProps {
  data: StudentClassProgress
}

export function ClassProgress({ data }: ClassProgressProps) {
  const t = useTranslations('stats.classProgress')
  const tKind = useTranslations('coursePage.hub.kindSuffix')
  const courseHref = `/courses/${data.courseSlug}`

  return (
    <Card className="bg-card border shadow-elevation-1 rounded-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-content-gap-xs">
          <School className="w-5 h-5" />
          {t('title')}
        </CardTitle>
        {data.className && <CardDescription>{data.className}</CardDescription>}
      </CardHeader>
      <CardContent>
        {data.lessons.length === 0 ? (
          <div className="text-center py-section-sm">
            <p className="text-body-sm font-medium text-muted-foreground">{t('empty')}</p>
            <SystemLink
              href={courseHref}
              className="inline-block mt-2 text-body-sm font-medium text-primary hover:underline"
            >
              {t('toClass')}
            </SystemLink>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {data.lessons.map((lesson) => (
              <li
                key={lesson.id}
                className="py-3 flex flex-col gap-content-gap-xs sm:flex-row sm:items-center sm:gap-content-gap-lg"
              >
                <div className="min-w-0 flex-1">
                  {lesson.href ? (
                    <SystemLink href={lesson.href} className="font-medium hover:underline">
                      {lesson.title}
                    </SystemLink>
                  ) : (
                    <span className="font-medium">{lesson.title}</span>
                  )}
                  <span className={cn('ms-2 text-body-xs font-medium', KIND_TEXT[lesson.type])}>
                    {tKind(lesson.type)}
                  </span>
                </div>
                <dl className="flex items-center gap-3 sm:gap-content-gap text-body-sm shrink-0">
                  <div className="flex items-center gap-content-gap-xs">
                    <dt className="text-muted-foreground">{t('completion')}</dt>
                    <dd className="flex items-center gap-content-gap-xs font-semibold">
                      <span
                        className="relative hidden sm:block w-16 overflow-hidden bg-muted rounded-full h-1.5"
                        aria-hidden="true"
                      >
                        <span
                          className="absolute inset-y-0 start-0 rounded-full bg-primary"
                          style={{ width: `${lesson.completion}%` }}
                        />
                      </span>
                      <span className="w-10 tabular-nums">{lesson.completion}%</span>
                    </dd>
                  </div>
                  <div className="flex items-center gap-1">
                    <dt className="text-muted-foreground">{t('independence')}</dt>
                    <dd className="w-10 font-semibold tabular-nums">
                      {percentText(lesson.independence)}
                    </dd>
                  </div>
                  <div className="flex items-center gap-1">
                    <dt className="text-muted-foreground">{t('score')}</dt>
                    <dd className="w-8 font-semibold tabular-nums">{lesson.score ?? '—'}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
