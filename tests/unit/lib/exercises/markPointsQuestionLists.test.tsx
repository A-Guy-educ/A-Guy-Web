// @vitest-environment jsdom
/**
 * Every place Web decides "is this block a question" counts an axis the
 * student marks points on, and still treats a plain axis as a picture.
 */
import { describe, expect, it } from 'vitest'
import type { ContentBlock, ExerciseBlockGroup } from '@/infra/types/exercise'
import { computeQuestionLabels, isLabelledQuestion } from '@/lib/exercises/computeSectionLabels'
import { isAnswerRequired } from '@/lib/exercises/sectionOutcome'
import { isGradedQuestionBlock } from '@/server/services/teacher-dashboard/teacher-classes'
import { isHelpQuestionBlock } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/ChatLessonView/ChatLessonRunnerView'
import { isChatNativeSection } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/ChatLessonView/bubbles/ExerciseSectionBubble'
import { isWalkerQuestion } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/ChatLessonView/useExerciseWalker'
import { markPointsBlock, plainAxisBlock } from '../../exercise-renderer/fixtures/axisPointsBlocks'

const marking = markPointsBlock() as unknown as ContentBlock
const plain = plainAxisBlock() as unknown as ContentBlock
const select = {
  id: 'q-select',
  type: 'question_select',
  variant: 'true_false',
  prompt: { type: 'rich_text', format: 'md-math-v1', value: 'True?', mediaIds: [] },
  options: [],
  answer: { correctOptionId: 'true' },
} as unknown as ContentBlock

describe.each([
  ['question labels (computeSectionLabels)', isLabelledQuestion],
  ['answer-required blocks (sectionOutcome)', isAnswerRequired],
  ['teacher dashboard questions (teacher-classes)', isGradedQuestionBlock],
  ['chat walker question count (useExerciseWalker)', isWalkerQuestion],
  ['chat help questions (ChatLessonRunnerView)', isHelpQuestionBlock],
] as Array<[string, (block: ContentBlock) => boolean]>)('%s', (_name, isQuestion) => {
  it('counts a marking axis and not a plain one', () => {
    expect(isQuestion(marking)).toBe(true)
    expect(isQuestion(plain)).toBe(false)
    expect(isQuestion(select)).toBe(true)
  })
})

describe('labels and chat sections', () => {
  it('gives a marking axis its own label, not a plain one', () => {
    const groups: ExerciseBlockGroup[] = [
      { sectionIndex: 0, blocks: [plain, select] },
      { sectionIndex: 1, blocks: [marking] },
    ]
    const labels = computeQuestionLabels(groups, false)
    expect(labels.get('q-select')).toBe('a')
    expect(labels.get('axis-points')).toBe('b')
    expect(labels.has('axis-plain')).toBe(false)
  })

  it('sends a section with a marking axis to ExerciseRenderer in the chat view', () => {
    expect(isChatNativeSection({ sectionIndex: 0, blocks: [plain, select] })).toBe(true)
    expect(isChatNativeSection({ sectionIndex: 0, blocks: [marking, select] })).toBe(false)
  })
})
