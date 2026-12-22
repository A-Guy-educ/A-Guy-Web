import '@/infra/config/server-init'

import { notFound, permanentRedirect, redirect } from 'next/navigation'

import { getSystemLocale } from '@/i18n/server-locale'
import { isValidContentLocale } from '@/infra/types/content'
import { movedLessonRedirectPath, type PageSearchParams } from '@/lib/lessons/canonicalLessonPath'
import { queryLessonBySlug } from '@/server/repos/queries/lessons'
import { queryLessonBlocks } from '@/server/repos/queries/lesson-blocks'
import { lessonSlugFallback } from '@/server/services/lesson-slug-fallback'

interface ContentPageRouteProps {
  params: Promise<{
    courseSlug: string
    chapterSlug: string
    lessonSlug: string
    pageSlug: string
  }>
  searchParams: Promise<PageSearchParams>
}

export default async function ContentPageRoute({ params, searchParams }: ContentPageRouteProps) {
  const { courseSlug, chapterSlug, lessonSlug, pageSlug } = await params

  const lesson = await queryLessonBySlug({ slug: lessonSlug })

  if (!lesson) {
    // The page belonged to the old lesson, so go to the replacement lesson's root (or the course page).
    const locale = await getSystemLocale()
    const fallback = await lessonSlugFallback({
      courseSlug,
      lessonSlug,
      locale: isValidContentLocale(locale) ? locale : undefined,
      searchParams: await searchParams,
    })
    if (fallback?.permanent) permanentRedirect(fallback.path)
    if (fallback) redirect(fallback.path)
    notFound()
  }

  const movedTo = movedLessonRedirectPath({
    lesson,
    courseSlug,
    chapterSlug,
    tail: `/content/${pageSlug}`,
    searchParams: await searchParams,
  })
  if (movedTo) permanentRedirect(movedTo)

  const chapter = typeof lesson.chapter === 'object' ? lesson.chapter : null
  const course = chapter && typeof chapter.course === 'object' ? chapter.course : null

  if (!chapter || !course || chapter.slug !== chapterSlug || course.slug !== courseSlug) {
    notFound()
  }

  const blocks = await queryLessonBlocks({ lessonId: lesson.id })
  const decodedSlug = decodeURIComponent(pageSlug)
  const blockIndex = blocks.findIndex((block) => {
    if (block.type !== 'contentPage') return false
    const cp = block.data as { slug?: string | null; id: string }
    return (cp.slug || cp.id) === decodedSlug
  })

  if (blockIndex < 0) {
    notFound()
  }

  redirect(
    `/courses/${courseSlug}/chapters/${chapterSlug}/lessons/${lessonSlug}?section=0&block=${blockIndex}`,
  )
}
