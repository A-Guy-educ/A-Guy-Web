// @vitest-environment jsdom
/**
 * Every place Web decides "is this block a question" counts a geometry
 * drawing with goals to prove, and still treats a plain drawing as a picture.
 */
import { describe, expect, it } from 'vitest'
import type { ContentBlock, ExerciseBlockGroup } from '@/infra/types/exercise'
import { computeQuestionLabels, isLabelledQuestion } from '@/lib/exercises/computeSectionLabels'
import { isAnswerRequired } from '@/lib/exercises/sectionOutcome'
import { isGradedQuestionBlock } from '@/server/services/teacher-dashboard/teacher-classes'
import { isHelpQuestionBlock } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/ChatLessonView/ChatLessonRunnerView'
import { isChatNativeSection } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/ChatLessonView/bubbles/ExerciseSectionBubble'
import { isWalkerQuestion } from '@/app/(frontend)/courses/[courseSlug]/chapters/[chapterSlug]/lessons/[lessonSlug]/_components/ChatLessonView/useExerciseWalker'
import {
  geometryProofBlock,
  plainGeometryBlock,
} from '../../exercise-renderer/fixtures/geometryProofBlocks'

const proof = geometryProofBlock() as unknown as ContentBlock
const picture = plainGeometryBlock() as unknown as ContentBlock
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
  ['chat help questions (ChatLessonRunnerView)', isHelpQuestionBlock],
] as Array<[string, (block: ContentBlock) => boolean]>)('%s', (_name, isQuestion) => {
  it('counts a drawing with goals, not a plain drawing', () => {
    expect(isQuestion(proof)).toBe(true)
    expect(isQuestion(picture)).toBe(false)
  })
})

describe('labels and chat sections', () => {
  it('counts a drawing with goals in the chat walker (which counts every drawing)', () => {
    expect(isWalkerQuestion(proof)).toBe(true)
  })

  it('gives a drawing with goals its own label, not a picture', () => {
    const groups: ExerciseBlockGroup[] = [
      { sectionIndex: 0, blocks: [picture, select] },
      { sectionIndex: 1, blocks: [proof] },
    ]
    const labels = computeQuestionLabels(groups, false)
    expect(labels.get('q-select')).toBe('a')
    expect(labels.get('geometry-proof')).toBe('b')
    expect(labels.has('geometry-plain')).toBe(false)
  })

  it('sends a section with a proof to ExerciseRenderer in the chat view', () => {
    expect(isChatNativeSection({ sectionIndex: 0, blocks: [picture, select] })).toBe(true)
    expect(isChatNativeSection({ sectionIndex: 0, blocks: [proof, select] })).toBe(false)
  })
})
