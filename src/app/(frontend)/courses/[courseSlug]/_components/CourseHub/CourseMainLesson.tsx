/**
 * The main lesson card (see pickMainLesson): the lesson to continue, the next
 * one, or the one for the chapter the class is on, with a button straight in.
 * "אנחנו בנושא אחר בכיתה" lets the student say which chapter the class is
 * on; with nothing to go on yet, the card asks that first.
 *
 * @fileType component
 * @domain frontend
 */
'use client'

import { useState } from 'react'

import { SystemLink } from '@/infra/loading/components/SystemLink'
import { useTranslations } from '@/ui/web/providers/I18n'

import { buildLessonHref } from '../CourseComposer/courseComposerLinks'
import { trackLessonOpen } from '../LessonListTab/trackLessonOpen'
import { RowChevron } from './ActivityIcon'
import { ClassChapterDialog, type ClassChapterOption } from './ClassChapterDialog'
import { ACTIVITY_BY_LESSON_TYPE, type ProgressMap, percentOf } from './courseHubTypes'
import type { MainLesson } from './pickMainLesson'
import { useLessonLabel } from './useLessonLabel'

interface CourseMainLessonProps {
  main: MainLesson
  progress: ProgressMap
  courseSlug: string
  chapters: ClassChapterOption[]
  onPickChapter: (chapterSlug: string) => void
}

export function CourseMainLesson({
  main,
  progress,
  courseSlug,
  chapters,
  onPickChapter,
}: CourseMainLessonProps) {
  const t = useTranslations('coursePage.hub.main')
  const lessonLabel = useLessonLabel()
  const [picking, setPicking] = useState(false)
  const { state, node } = main
  const href = node ? buildLessonHref(node, courseSlug) : null
  const percent = node ? percentOf(progress, node) : 0

  const meta =
    state === 'continue'
      ? t('percentDone').replace('{percent}', String(percent))
      : state === 'next'
        ? t('nextMeta')
        : (node?.chapterTitle ?? '')
  const action = state === 'continue' || percent > 0 ? t('continueAction') : t('startAction')

  return (
    <section className="main-lesson" aria-labelledby="main-lesson-title">
      <div className="main-lesson-copy">
        <p className="main-lesson-desc">{t(`${state}Desc`)}</p>
        {node && href ? (
          <>
            <h3
              id="main-lesson-title"
              className={`main-lesson-title kind-${ACTIVITY_BY_LESSON_TYPE[node.lessonType]}`}
            >
              {lessonLabel(node)}
            </h3>
            {meta && <p className="main-lesson-meta">{meta}</p>}
          </>
        ) : (
          <h3 id="main-lesson-title" className="main-lesson-title">
            {t('unknownTitle')}
          </h3>
        )}
      </div>
      {node && href ? (
        <SystemLink
          href={href}
          className="main-lesson-action"
          onClick={() => trackLessonOpen(node.lesson, courseSlug)}
        >
          {action}
          <RowChevron />
        </SystemLink>
      ) : (
        <button type="button" className="main-lesson-action" onClick={() => setPicking(true)}>
          {t('pickChapter')}
          <RowChevron />
        </button>
      )}
      {node && chapters.length > 0 && (
        <button type="button" className="main-lesson-other" onClick={() => setPicking(true)}>
          {t('otherTopic')}
        </button>
      )}
      <ClassChapterDialog
        open={picking}
        onOpenChange={setPicking}
        chapters={chapters}
        onPick={(slug) => {
          onPickChapter(slug)
          setPicking(false)
        }}
      />
    </section>
  )
}
