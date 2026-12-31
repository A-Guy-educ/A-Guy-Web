/**
 * The course page's lesson views (solo / B2C), per the course-date demo and
 * the recommendation spec: "המלצות המורה" (four leading picks and four more),
 * "לפי תאריך" (the lessons planned closest to today) and "לפי נושא" (one
 * parent topic along the year), eight more on each "הצג שיעורים נוספים".
 * Typing in the chat box above turns the list into the lessons asked for,
 * filled with the date suggestions. All rule-based
 * (`@/lib/lesson-recommendations`), no AI. The main lesson card above already
 * stands for the lesson the student is on, so no row here is singled out.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import { CalendarDays, ChevronDown, Folder, Star } from 'lucide-react'
import { useMemo, useState } from 'react'

import { recommendLessons } from '@/lib/lesson-recommendations/recommendLessons'
import { timingOfWeek } from '@/lib/lesson-recommendations/schoolWeek'
import { searchLessons } from '@/lib/lesson-recommendations/searchLessons'
import { DEFAULT_REC_PARAMS, type RecExam } from '@/lib/lesson-recommendations/types'
import {
  lessonsByChapter,
  lessonsByDate,
  lessonsByTopic,
  parentTopicsOf,
} from '@/lib/lesson-recommendations/views'
import { cn } from '@/infra/utils/ui'
import { pickRecommendedTiming } from '@/server/constants/recommended-timing'
import { useTranslations } from '@/ui/web/providers/I18n'

import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'
import { useLessonTimingLabel } from '../LessonListTab/useLessonTimingLabel'
import { ClassLessonRow } from './ClassLessonRow'
import { type ProgressMap, percentOf } from './courseHubTypes'
import { buildRecInput, toSearchableLessons } from './recommendationInput'

type View = 'recommended' | 'date' | 'topic'

const VIEWS: ReadonlyArray<{ view: View; Icon: typeof Star }> = [
  { view: 'recommended', Icon: Star },
  { view: 'date', Icon: CalendarDays },
  { view: 'topic', Icon: Folder },
]

/** Parent topic keys with a name in `coursePage.hub.views.topics`. */
const NAMED_TOPICS = new Set([
  'algebra',
  'geometry',
  'functions',
  'analytic-geometry',
  'trigonometry',
  'statistics',
  'probability',
  'sequences',
  'calculus',
])

interface CourseLessonViewsProps {
  /** The lessons the student can open, in course order; a lesson's number is its place here. */
  lessons: LessonSearchNode[]
  progress: ProgressMap
  courseSlug: string
  /** Today's school week (see schoolWeekInIsrael). */
  week: number
  parallelTopics?: string[] | null
  exam: RecExam | null
  /** What the student typed in the chat box. */
  query: string
  onClearSearch: () => void
}

export function CourseLessonViews({
  lessons,
  progress,
  courseSlug,
  week,
  parallelTopics,
  exam,
  query,
  onClearSearch,
}: CourseLessonViewsProps) {
  const t = useTranslations('coursePage.hub.views')
  const timingLabel = useLessonTimingLabel()
  const [view, setView] = useState<View>('recommended')
  const [pickedTopic, setPickedTopic] = useState<string | null>(null)
  const searching = query.trim().length > 0

  const input = useMemo(
    () => buildRecInput({ nodes: lessons, progress, week, parallelTopics, exam }),
    [lessons, progress, week, parallelTopics, exam],
  )
  const searchable = useMemo(() => toSearchableLessons(lessons), [lessons])
  const byId = useMemo(
    () => new Map(lessons.map((node, index) => [node.lesson.id, { node, seq: index + 1 }])),
    [lessons],
  )

  const topicLabels = Object.fromEntries([...NAMED_TOPICS].map((key) => [key, t(`topics.${key}`)]))
  // A course not mapped to parent topics yet offers its chapters instead.
  const parents = parentTopicsOf(input)
  const topics =
    parents.length > 0
      ? parents.map((key) => ({
          key,
          label: topicLabels[key] ?? key,
          ids: idsOf(lessonsByTopic(input, key)),
        }))
      : [...new Map(lessons.map((n) => [n.chapterSlug, n.chapterTitle ?? ''])).entries()].map(
          ([key, label]) => ({ key, label, ids: idsOf(lessonsByChapter(input, key)) }),
        )
  const topic = topics.find((entry) => entry.key === pickedTopic) ?? topics[0]

  // "Show more" pages count for one list; any other list starts again at eight.
  const listKey = searching ? `search:${query}` : view === 'topic' ? `topic:${topic?.key}` : view
  const [paging, setPaging] = useState({ key: listKey, pages: 1 })
  const pages = paging.key === listKey ? paging.pages : 1
  const limit = pages * DEFAULT_REC_PARAMS.page

  const choose = (next: View) => {
    setView(next)
    if (searching) onClearSearch()
  }

  const rows = (ids: string[], withDate = false) => (
    <ol className="class-rows">
      {ids.map((id) => {
        const entry = byId.get(id)
        if (!entry) return null
        const timing = pickRecommendedTiming(entry.node.lesson)
        return (
          <ClassLessonRow
            key={id}
            node={entry.node}
            seq={entry.seq}
            percent={percentOf(progress, entry.node)}
            isCurrent={false}
            courseSlug={courseSlug}
            dateLabel={withDate ? (timing ? timingLabel(timing) : t('noDate')) : undefined}
          />
        )
      })}
    </ol>
  )
  const showMore = (total: number) =>
    limit < total && (
      <button
        type="button"
        className="class-more"
        onClick={() => setPaging({ key: listKey, pages: pages + 1 })}
      >
        {t('showMore')}
        <ChevronDown aria-hidden="true" />
      </button>
    )
  const heading = (label: string, options: { side?: string; lead?: boolean } = {}) => (
    <h3 className={cn('class-view-head', options.lead && 'lead')}>
      <span>{label}</span>
      {options.side && <small>{options.side}</small>}
    </h3>
  )

  let content
  if (searching) {
    const recommended = recommendLessons(input)
    const { matched, matches } = searchLessons(input, query, searchable, topicLabels)
    const matchIds = idsOf(matches)
    const others = idsOf([...recommended.top, ...recommended.more, ...recommended.rest]).filter(
      (id) => !matchIds.includes(id),
    )
    content = (
      <>
        {matched ? (
          <>
            {heading(t('searchHeading'), { side: query.trim(), lead: true })}
            {rows(matchIds)}
          </>
        ) : (
          <>
            {heading(t('searchEmpty'), { lead: true })}
            <p className="hub-empty">{t('searchEmptyHint')}</p>
          </>
        )}
        {heading(t('searchMore'))}
        {rows(others.slice(0, Math.max(0, limit - matchIds.length)))}
        {showMore(matchIds.length + others.length)}
      </>
    )
  } else if (view === 'recommended') {
    const { top, more, rest } = recommendLessons(input)
    const shown = idsOf([...top, ...more, ...rest]).slice(0, limit)
    content = (
      <>
        {heading(t('recommendedNow'), { lead: true })}
        {rows(shown.slice(0, top.length))}
        {shown.length > top.length && (
          <>
            {heading(t('moreOptions'))}
            {rows(shown.slice(top.length))}
          </>
        )}
        {showMore(top.length + more.length + rest.length)}
      </>
    )
  } else if (view === 'date') {
    const ids = idsOf(lessonsByDate(input))
    content = (
      <>
        {heading(t('byDateHeading'), { side: timingLabel(timingOfWeek(week)), lead: true })}
        {rows(ids.slice(0, limit), true)}
        {showMore(ids.length)}
      </>
    )
  } else {
    content = (
      <>
        <div className="class-topics" role="group" aria-label={t('topicsLabel')}>
          {topics.map((entry) => (
            <button
              key={entry.key}
              type="button"
              className={cn('class-topic', entry.key === topic?.key && 'active')}
              aria-pressed={entry.key === topic?.key}
              onClick={() => setPickedTopic(entry.key)}
            >
              {entry.label}
            </button>
          ))}
        </div>
        {topic && rows(topic.ids.slice(0, limit))}
        {topic && showMore(topic.ids.length)}
      </>
    )
  }

  return (
    <>
      <div className="class-views" role="tablist" aria-label={t('label')}>
        {VIEWS.map(({ view: tab, Icon }) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={!searching && view === tab}
            className={cn('class-view-tab', !searching && view === tab && 'active')}
            onClick={() => choose(tab)}
          >
            <Icon aria-hidden="true" />
            {t(`tabs.${tab}`)}
          </button>
        ))}
        {searching && (
          <button type="button" className="class-clear-search" onClick={onClearSearch}>
            {t('clearSearch')}
          </button>
        )}
      </div>
      <div role="tabpanel">{content}</div>
    </>
  )
}

const idsOf = (items: ReadonlyArray<{ id: string }>) => items.map((item) => item.id)
