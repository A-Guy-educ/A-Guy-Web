// @vitest-environment jsdom
/**
 * The chat view reads the student's work (a geometry proof in progress) when
 * a message is sent and adds it after the section's context, so every
 * message and help chip sees the proof as it is now.
 */
import { useChatChannel } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/ChatLessonView/useChatChannel'
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function makeSseResponse(text: string) {
  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`event: chunk\ndata: ${JSON.stringify({ text })}\n\n`))
      controller.enqueue(encoder.encode(`event: done\ndata: {}\n\n`))
      controller.close()
    },
  })
  return new Response(stream, { status: 200, headers: { 'Content-Type': 'text/event-stream' } })
}

const baseArgs = {
  lessonId: 'lesson-1',
  currentExerciseId: 'ex-1',
  currentExerciseContext: 'SECTION BLOCKS',
  append: vi.fn(),
  replace: vi.fn(),
  acknowledgment: 'ack',
  errorMessage: 'err',
  authRequiredMessage: 'auth',
  quotaExceededMessage: 'quota',
}

async function sentMessage(send: () => void): Promise<string> {
  await act(async () => {
    send()
    await new Promise((r) => setTimeout(r, 20))
  })
  const [, init] = vi.mocked(globalThis.fetch).mock.calls.at(-1)!
  return (JSON.parse((init as RequestInit).body as string) as { message: string }).message
}

describe('useChatChannel — live exercise context', () => {
  const originalFetch = globalThis.fetch
  beforeEach(() => {
    globalThis.fetch = vi.fn().mockImplementation(async () => makeSseResponse('hi'))
  })
  afterEach(() => {
    globalThis.fetch = originalFetch
    vi.restoreAllMocks()
  })

  it('adds the student’s current work after the section context, read at send time', async () => {
    let work = 'PROOF: 1 step'
    const liveExerciseContext = vi.fn(() => work)
    const { result } = renderHook(() => useChatChannel({ ...baseArgs, liveExerciseContext }))

    const first = await sentMessage(() => result.current.send('why is my step wrong?'))
    expect(first).toBe(
      '<exercise-context>\nSECTION BLOCKS\n\nPROOF: 1 step\n</exercise-context>\n\nwhy is my step wrong?',
    )

    work = 'PROOF: 2 steps'
    const second = await sentMessage(() => result.current.requestCorrection('give a hint'))
    expect(second).toContain('SECTION BLOCKS\n\nPROOF: 2 steps')
  })

  it('sends only the section context when there is no work to add', async () => {
    const { result } = renderHook(() =>
      useChatChannel({ ...baseArgs, liveExerciseContext: () => null }),
    )
    const message = await sentMessage(() => result.current.send('hello'))
    expect(message).toBe('<exercise-context>\nSECTION BLOCKS\n</exercise-context>\n\nhello')
  })
})
