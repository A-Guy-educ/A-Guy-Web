/**
 * getTeacherFeedback: the course page line comes from the lesson the student
 * last answered in, and the sentence picked for an attempt is stored so a
 * refresh shows it again.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  lastAttempt: vi.fn(),
  loadLessonQuestions: vi.fn(),
  loadProgressDocs: vi.fn(),
  loadAttempts: vi.fn(),
  findLearningStates: vi.fn(),
  findLessonChatPercents: vi.fn(),
  saveLearningStates: vi.fn(),
}))

vi.mock('@/infra/db/content-db', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/infra/db/content-db')>()
  return {
    ...actual,
    getContentDb: async () => ({
      collection: () => ({
        find: () => ({ sort: () => ({ limit: () => ({ toArray: mocks.lastAttempt }) }) }),
      }),
    }),
  }
})
vi.mock('@/server/services/teacher-dashboard/teacher-classes', () => ({
  loadLessonQuestions: mocks.loadLessonQuestions,
  loadProgressDocs: mocks.loadProgressDocs,
  loadAttempts: mocks.loadAttempts,
}))
vi.mock('@/server/services/learning-state', () => ({
  findLearningStates: mocks.findLearningStates,
  findLessonChatPercents: mocks.findLessonChatPercents,
  saveLearningStates: mocks.saveLearningStates,
}))

import { FEEDBACK_SENTENCES } from '@/lib/teacher-feedback/feedbackSentences'
import { getTeacherFeedback } from '@/server/services/teacher-feedback'

const USER = '64c0000000000000000000aa'
const COURSE = '64c0000000000000000000cc'
const LESSON = '64c000000000000000000011'

/** One lesson with two questions, one exercise each. */
function givenLesson(attempts: Array<{ block: string; solved?: boolean; wrongCount?: number }>) {
  mocks.lastAttempt.mockResolvedValue([{ lesson: LESSON }])
  mocks.loadLessonQuestions.mockResolvedValue({
    chapters: [],
    lessons: [
      {
        id: LESSON,
        title: 'מקביליות',
        type: 'practice',
        questions: [
          { exerciseId: 'e1', blockId: 'b1' },
          { exerciseId: 'e2', blockId: 'b2' },
        ],
        sections: [
          { id: 's1', exerciseId: 'e1', blockIds: ['b1'] },
          { id: 's2', exerciseId: 'e2', blockIds: ['b2'] },
        ],
      },
    ],
  })
  mocks.loadProgressDocs.mockResolvedValue([])
  mocks.loadAttempts.mockResolvedValue(
    attempts.map((a) => ({
      user: USER,
      lesson: LESSON,
      exercise: a.block === 'b1' ? 'e1' : 'e2',
      ...a,
    })),
  )
  mocks.findLessonChatPercents.mockResolvedValue({})
}

const feedback = () => getTeacherFeedback(USER, COURSE, [LESSON])

describe('getTeacherFeedback', () => {
  beforeEach(() => {
    Object.values(mocks).forEach((mock) => mock.mockReset())
    mocks.findLearningStates.mockResolvedValue({})
    mocks.saveLearningStates.mockResolvedValue(undefined)
  })

  it('has nothing to say to a student who answered nothing yet', async () => {
    mocks.lastAttempt.mockResolvedValue([])
    expect(await feedback()).toBeNull()
    expect(mocks.saveLearningStates).not.toHaveBeenCalled()
  })

  it('invites a student who stopped half-way to continue', async () => {
    givenLesson([{ block: 'b1', solved: true }])
    expect(await feedback()).toEqual({
      kind: 'continue',
      sentence: FEEDBACK_SENTENCES.continue[0],
      lessonId: LESSON,
    })
  })

  it('praises a finished lesson answered right first time', async () => {
    givenLesson([
      { block: 'b1', solved: true },
      { block: 'b2', solved: true },
    ])
    expect((await feedback())?.kind).toBe('high')
  })

  it('motivates after a finished lesson that ended wrong', async () => {
    givenLesson([
      { block: 'b1', solved: true },
      { block: 'b2', solved: false, wrongCount: 3 },
    ])
    expect((await feedback())?.kind).toBe('low')
  })

  it('stores the sentence picked for a new attempt', async () => {
    givenLesson([{ block: 'b1', solved: true }])
    await feedback()
    expect(mocks.saveLearningStates).toHaveBeenCalledWith(USER, [
      {
        kind: 'teacher-feedback',
        key: COURSE,
        state: {
          attempt: `${LESSON}:continue`,
          sentence: FEEDBACK_SENTENCES.continue[0],
          cursors: { continue: 0 },
        },
      },
    ])
  })

  it('shows the stored sentence again on a refresh, without writing', async () => {
    givenLesson([{ block: 'b1', solved: true }])
    mocks.findLearningStates.mockResolvedValue({
      [`teacher-feedback:${COURSE}`]: {
        attempt: `${LESSON}:continue`,
        sentence: FEEDBACK_SENTENCES.continue[1],
        cursors: { continue: 1 },
      },
    })
    expect((await feedback())?.sentence).toBe(FEEDBACK_SENTENCES.continue[1])
    expect(mocks.saveLearningStates).not.toHaveBeenCalled()
  })
})
