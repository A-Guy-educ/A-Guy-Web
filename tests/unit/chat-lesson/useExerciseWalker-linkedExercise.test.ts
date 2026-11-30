// @vitest-environment jsdom
/**
 * `?block=N` links in the chat view (e.g. back from sign-in after a guest
 * trial): the walker opens on exercise N's first section, replaying earlier
 * exercises like a resume, without ever moving a student backwards.
 */
import { useExerciseWalker } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/ChatLessonView/useExerciseWalker'
import type { StreamEntry } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/ChatLessonView/types'
import type { Exercise } from '@/infra/types/content'
import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

function makeExercise(id: string, sectionCount: number): Exercise {
  const sections = Array.from({ length: sectionCount }, (_, idx) => ({
    id: `${id}-s${idx}`,
    title: `סעיף ${idx + 1}`,
    content: {
      blocks: [
        {
          id: `${id}-s${idx}-q`,
          type: 'question_select',
          variant: 'true_false',
          question: { blocks: [] },
          options: [
            { id: 'a', label: 'A' },
            { id: 'b', label: 'B' },
          ],
          answer: { correctOptionId: 'a' },
        },
      ],
    },
    order: idx,
  }))
  return { id, title: id, slug: id, sections, content: { blocks: [] } } as unknown as Exercise
}

// ex1 has two sections, so ex2 starts at walker step 2.
const exercises = [makeExercise('ex1', 2), makeExercise('ex2', 1), makeExercise('ex3', 1)]

function openWalker(args: { linkedExerciseIndex?: number | null; initialStepCursor?: number }) {
  const entries: StreamEntry[] = []
  const { result } = renderHook(() =>
    useExerciseWalker({
      exercises,
      append: (e) => entries.push(e),
      isHebrew: true,
      ...args,
    }),
  )
  return { result, keys: () => entries.map((e) => e.key) }
}

describe('useExerciseWalker — ?block= link', () => {
  it('opens on the linked exercise, with the earlier ones above it', () => {
    const { result, keys } = openWalker({ linkedExerciseIndex: 1 })
    expect(result.current.currentStepKey).toBe('sec-ex2-0')
    expect(keys()).toEqual(['intro-ex1', 'sec-ex1-0', 'sec-ex1-1', 'intro-ex2', 'sec-ex2-0'])
  })

  it('keeps a saved position further on (reloading the link never moves back)', () => {
    const { result } = openWalker({ linkedExerciseIndex: 1, initialStepCursor: 3 })
    expect(result.current.currentStepKey).toBe('sec-ex3-0')
  })

  it('opens at the link when the saved position is earlier', () => {
    const { result } = openWalker({ linkedExerciseIndex: 1, initialStepCursor: 1 })
    expect(result.current.currentStepKey).toBe('sec-ex2-0')
  })

  it.each([null, 7])('starts from the top without a usable link (%s)', (linkedExerciseIndex) => {
    const { result, keys } = openWalker({ linkedExerciseIndex })
    expect(result.current.currentStepKey).toBe('sec-ex1-0')
    expect(keys()).toEqual(['intro-ex1', 'sec-ex1-0'])
  })
})
