/**
 * Axis blocks as Admin authors them: a plain axis (a picture) and an axis the
 * student marks A(2, 3) and B(-4, 1) on (Admin's "Mark points" preset).
 */
import type { AxisSpecV1 } from '@/infra/contracts'
import type { InlineRichText, MarkPointsBlock, QuestionAxisBlock } from '@/infra/types/exercise'

const text = (value = ''): InlineRichText => ({
  type: 'rich_text',
  format: 'md-math-v1',
  value,
  mediaIds: [],
})

const axis = (bound: number): AxisSpecV1 =>
  ({
    kind: 'cartesian',
    units: 1,
    grid: { enabled: true, color: '#e0e0e0' },
    axes: {
      showNumbers: true,
      showLabels: true,
      ticks: 1,
      labels: { x: 'x', y: 'y' },
      origin: { x: 0, y: 0 },
    },
    viewportMode: 'manual',
    viewport: { xMin: -bound, xMax: bound, yMin: -bound, yMax: bound },
    elements: { points: [], graphs: [] },
    interactive: false,
  }) as AxisSpecV1

export const plainAxisBlock = (): QuestionAxisBlock => ({
  id: 'axis-plain',
  type: 'question_axis',
  prompt: text(),
  layout: 'textRight',
  axis: axis(10),
  displaySize: 'full',
})

export const markPointsBlock = (): MarkPointsBlock => ({
  ...plainAxisBlock(),
  id: 'axis-points',
  prompt: text('Mark the points $A(2, 3)$ and $B(-4, 1)$.'),
  axis: axis(6),
  answer: {
    kind: 'points',
    points: [
      { label: 'A', x: 2, y: 3 },
      { label: 'B', x: -4, y: 1 },
    ],
    snap: 1,
  },
})
