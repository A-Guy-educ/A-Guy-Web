/**
 * GET /api/lessons/[lessonId]/pdf-preview?v=<version>
 *
 * Page 1 of the lesson's first content PDF, as its own one-page file — what
 * guests in the PDF-preview test see on the lesson intro. It takes a lesson id,
 * never a filename, and can only ever return that one page of the lesson's
 * content file (see lesson-pdf-preview.ts).
 *
 * `v` names the file version (a hash of media id + updatedAt), so a response never
 * changes under its URL and the CDN may keep it; any other `v` is redirected
 * to the current one.
 */

import { NextRequest, NextResponse } from 'next/server'

import { loadLessonPdfPreviewFile } from '@/server/services/lesson-pdf-preview'

export const runtime = 'nodejs'

const IMMUTABLE = 'public, max-age=31536000, s-maxage=31536000, immutable'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ lessonId: string }> },
): Promise<NextResponse> {
  // public endpoint — serves page 1 of a lesson PDF only
  const { lessonId } = await params
  const result = await loadLessonPdfPreviewFile(lessonId, request.nextUrl.searchParams.get('v'))

  if (result.kind === 'missing') {
    return NextResponse.json(
      { error: 'Not found' },
      { status: 404, headers: { 'Cache-Control': 'no-store' } },
    )
  }
  if (result.kind === 'moved') {
    const response = NextResponse.redirect(new URL(result.url, request.url), 307)
    response.headers.set('Cache-Control', 'no-store')
    return response
  }
  return new NextResponse(Buffer.from(result.bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="preview.pdf"',
      'Cache-Control': IMMUTABLE,
    },
  })
}
