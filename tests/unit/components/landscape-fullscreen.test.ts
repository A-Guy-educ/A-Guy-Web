/**
 * @fileType test
 * @domain frontend
 * @pattern landscape-fullscreen
 * @ai-summary A phone held sideways drops the lesson chrome (the
 *             `landscape-fullscreen:` variant) and the PDF.js toolbar; both
 *             sides must key off the same media query.
 */

// @vitest-environment jsdom
import { readFileSync } from 'fs'
import path from 'path'
import { afterEach, describe, expect, it } from 'vitest'

import {
  PHONE_LANDSCAPE_MEDIA,
  enableLandscapeFullscreen,
} from '@/ui/web/media/PDFMedia/pdfViewerBridge'

const read = (file: string) => readFileSync(path.join(process.cwd(), file), 'utf8')

const LESSON = 'src/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]'

describe('landscape fullscreen', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('defines the CSS variant with the same query the PDF viewer uses', () => {
    const css = read('src/app/(frontend)/globals.css')
    expect(css).toContain('@custom-variant landscape-fullscreen')
    expect(css).toContain(`@media ${PHONE_LANDSCAPE_MEDIA}`)
  })

  it('hides the PDF.js toolbar once, under the sideways-phone query', () => {
    const iframe = document.createElement('iframe')
    document.body.appendChild(iframe)

    enableLandscapeFullscreen(iframe)
    enableLandscapeFullscreen(iframe)

    const styles = iframe.contentDocument?.head.querySelectorAll('style') ?? []
    expect(styles).toHaveLength(1)
    const css = styles[0]?.textContent ?? ''
    expect(css).toContain(`@media ${PHONE_LANDSCAPE_MEDIA}`)
    expect(css).toContain('.toolbar')
    expect(css).toContain('#viewerContainer')
  })

  it('is opted into by the Media and Scroll tabs only', () => {
    const workspace = read(
      `${LESSON}/exercises/[exerciseSlug]/_components/ExerciseWorkspace/index.tsx`,
    )
    expect(workspace).toContain('data-landscape-fullscreen')

    expect(read(`${LESSON}/_components/MediaTabContent/index.tsx`)).toContain('landscapeFullscreen')
    expect(read(`${LESSON}/_components/BlocksDocumentLessonView/index.tsx`)).toContain(
      'landscapeFullscreen',
    )
    expect(read(`${LESSON}/_components/ChatLessonView/index.tsx`)).not.toContain(
      'landscapeFullscreen',
    )
  })
})
