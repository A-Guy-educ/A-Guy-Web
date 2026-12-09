/**
 * Number line blocks as Admin authors them: the "Number line" preset (0 to 1
 * in quarters, boxes at 1/4 and 3/4, place 1/3) and the same line as a picture.
 */
import type { NumberLineBlock, QuestionAxisBlock } from '@/infra/types/exercise'

export const numberLineBlock = (): NumberLineBlock => ({
  id: 'number-line',
  type: 'question_axis',
  prompt: {
    type: 'rich_text',
    format: 'md-math-v1',
    value: String.raw`Fill in the missing numbers and place $\frac{1}{3}$ on the line.`,
    mediaIds: [],
  },
  layout: 'textAbove',
  axis: { kind: 'numberLine', min: '0', max: '1', step: '1/4' },
  displaySize: 'full',
  answer: { kind: 'numberLine', blanks: ['1/4', '3/4'], marks: ['1/3'] },
})

export const numberLinePicture = (): QuestionAxisBlock => ({
  ...numberLineBlock(),
  id: 'number-line-picture',
  answer: undefined,
})
