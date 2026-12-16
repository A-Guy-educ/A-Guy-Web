// @vitest-environment jsdom
/**
 * Every place Web decides "is this block a question" counts an axis the
 * student answers on (points to mark, a number line to fill in), and still
 * treats a plain axis or a bare number line as a picture.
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
import {
  numberLineBlock,
  numberLinePicture,
} from '../../exercise-renderer/fixtures/numberLineBlocks'

const marking = markPointsBlock() as unknown as ContentBlock
const plain = plainAxisBlock() as unknown as ContentBlock
const line = numberLineBlock() as unknown as ContentBlock
const linePicture = numberLinePicture() as unknown as ContentBlock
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
  it('counts a marking axis and a number line question, not a plain axis or a bare line', () => {
    expect(isQuestion(marking)).toBe(true)
    expect(isQuestion(line)).toBe(true)
    expect(isQuestion(plain)).toBe(false)
    expect(isQuestion(linePicture)).toBe(false)
    expect(isQuestion(select)).toBe(true)
  })
})

describe('labels and chat sections', () => {
  it('gives a marking axis and a number line question their own labels, not a picture', () => {
    const groups: ExerciseBlockGroup[] = [
      { sectionIndex: 0, blocks: [plain, linePicture, select] },
      { sectionIndex: 1, blocks: [marking] },
      { sectionIndex: 2, blocks: [line] },
    ]
    const labels = computeQuestionLabels(groups, false)
    expect(labels.get('q-select')).toBe('a')
    expect(labels.get('axis-points')).toBe('b')
    expect(labels.get('number-line')).toBe('c')
    expect(labels.has('axis-plain')).toBe(false)
    expect(labels.has('number-line-picture')).toBe(false)
  })

  it('sends a section with an axis question to ExerciseRenderer in the chat view', () => {
    expect(isChatNativeSection({ sectionIndex: 0, blocks: [plain, linePicture, select] })).toBe(
      true,
    )
    expect(isChatNativeSection({ sectionIndex: 0, blocks: [marking, select] })).toBe(false)
    expect(isChatNativeSection({ sectionIndex: 0, blocks: [line, select] })).toBe(false)
  })
})
