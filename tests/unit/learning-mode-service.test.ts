import { ObjectId } from 'mongodb'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  findOne,
  findLearningStates,
  saveLearningStates,
  setCurrentCourse,
  findStudentClassCourse,
} = vi.hoisted(() => ({
  findOne: vi.fn(),
  findLearningStates: vi.fn(),
  saveLearningStates: vi.fn(),
  setCurrentCourse: vi.fn(),
  findStudentClassCourse: vi.fn(),
}))

vi.mock('@/infra/db/content-db', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/infra/db/content-db')>()),
  getContentDb: async () => ({ collection: () => ({ findOne }) }),
}))
vi.mock('@/server/services/learning-state', () => ({ findLearningStates, saveLearningStates }))
vi.mock('@/server/services/user-course-selection', () => ({ setCurrentCourse }))
vi.mock('@/server/services/classroom/class-enrollment', () => ({ findStudentClassCourse }))

import { parseLearningMode } from '@/infra/learning-state/learning-mode'
import { getLearningMode, setLearningMode } from '@/server/services/classroom/learning-mode'

const STUDENT = '64c0000000000000000000aa'
const COURSE = '64c0000000000000000000cc'
const STORED_KEY = 'learning-mode:student'

describe('parseLearningMode', () => {
  it('is class unless solo was picked', () => {
    expect(parseLearningMode({ mode: 'solo' })).toBe('solo')
    expect(parseLearningMode({ mode: 'class' })).toBe('class')
    expect(parseLearningMode(undefined)).toBe('class')
    expect(parseLearningMode({ mode: 'other' })).toBe('class')
  })
})

describe('getLearningMode', () => {
  beforeEach(() => {
    findOne.mockReset()
    findLearningStates.mockReset().mockResolvedValue({})
  })

  it('has no mode for anyone on no class roster, without reading a stored one', async () => {
    findOne.mockResolvedValue(null)

    expect(await getLearningMode(STUDENT)).toBeNull()
    expect(findOne.mock.calls[0][0]).toEqual({
      students: { $in: [STUDENT, new ObjectId(STUDENT)] },
    })
    expect(findLearningStates).not.toHaveBeenCalled()
  })

  it('starts a class student in class mode', async () => {
    findOne.mockResolvedValue({ _id: 'class-1' })

    expect(await getLearningMode(STUDENT)).toBe('class')
  })

  it("returns the student's stored pick", async () => {
    findOne.mockResolvedValue({ _id: 'class-1' })
    findLearningStates.mockResolvedValue({ [STORED_KEY]: { mode: 'solo' } })

    expect(await getLearningMode(STUDENT)).toBe('solo')
  })
})

describe('setLearningMode', () => {
  beforeEach(() => {
    findOne.mockReset().mockResolvedValue({ _id: 'class-1' })
    saveLearningStates.mockReset().mockResolvedValue(undefined)
    setCurrentCourse.mockReset().mockResolvedValue(undefined)
    findStudentClassCourse.mockReset().mockResolvedValue({ id: COURSE, slug: 'grade-9' })
  })

  it('saves nothing for anyone on no class roster', async () => {
    findOne.mockResolvedValue(null)

    expect(await setLearningMode(STUDENT, 'solo')).toEqual({ status: 'not_class_student' })
    expect(saveLearningStates).not.toHaveBeenCalled()
  })

  it('saves solo and leaves the current course alone', async () => {
    expect(await setLearningMode(STUDENT, 'solo')).toEqual({
      status: 'saved',
      mode: 'solo',
      classCourseSlug: null,
    })
    expect(saveLearningStates).toHaveBeenCalledWith(STUDENT, [
      { kind: 'learning-mode', key: 'student', state: { mode: 'solo' } },
    ])
    expect(setCurrentCourse).not.toHaveBeenCalled()
  })

  it("points a switch to class back at the class's course", async () => {
    expect(await setLearningMode(STUDENT, 'class')).toEqual({
      status: 'saved',
      mode: 'class',
      classCourseSlug: 'grade-9',
    })
    expect(setCurrentCourse).toHaveBeenCalledWith(STUDENT, new ObjectId(COURSE))
  })

  it('still saves class mode when no class has a course left', async () => {
    findStudentClassCourse.mockResolvedValue(null)

    expect(await setLearningMode(STUDENT, 'class')).toMatchObject({ classCourseSlug: null })
    expect(saveLearningStates).toHaveBeenCalled()
    expect(setCurrentCourse).not.toHaveBeenCalled()
  })
})
