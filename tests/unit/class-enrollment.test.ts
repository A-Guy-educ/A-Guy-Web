import { ObjectId } from 'mongodb'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { collections, queryCourseSlugById } = vi.hoisted(() => ({
  collections: new Map<string, Record<string, ReturnType<typeof vi.fn>>>(),
  queryCourseSlugById: vi.fn(),
}))

vi.mock('@/infra/db/content-db', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/infra/db/content-db')>()),
  getContentDb: async () => ({ collection: (name: string) => collections.get(name) }),
}))
vi.mock('@/server/repos/queries/courses', () => ({ queryCourseSlugById }))

import {
  enrollStudentInClass,
  findStudentClassCourseSlug,
  listJoinableSchools,
} from '@/server/services/classroom/class-enrollment'

const SCHOOL_A = new ObjectId()
const SCHOOL_B = new ObjectId()
const CLASS_ID = new ObjectId()
const COURSE_ID = new ObjectId()
const USER_ID = new ObjectId().toString()
const PROFILE = { firstName: 'נועה', lastName: 'כהן', phone: '0501234567' }

function findReturning(docs: unknown[]) {
  return vi.fn(() => ({ toArray: async () => docs }))
}

describe('listJoinableSchools', () => {
  it('groups classes under their school and drops schools with none', async () => {
    collections.set('schools', {
      find: findReturning([
        { _id: SCHOOL_A, name: 'תיכון אלון' },
        { _id: SCHOOL_B, name: 'אורט' },
      ]),
    })
    collections.set('classes', {
      find: findReturning([
        { _id: CLASS_ID, name: 'ט׳2', school: SCHOOL_A },
        { _id: new ObjectId(), name: 'ט׳1', school: SCHOOL_A.toString() },
      ]),
    })

    const schools = await listJoinableSchools()

    expect(schools).toHaveLength(1)
    expect(schools[0]).toMatchObject({ id: SCHOOL_A.toString(), name: 'תיכון אלון' })
    expect(schools[0].classes.map((c) => c.name)).toEqual(['ט׳1', 'ט׳2'])
    expect(schools[0].classes.map((c) => c.teacherName)).toEqual([null, null])
  })

  it("names each class's first teacher with a name, by first name", async () => {
    const GUY = new ObjectId()
    const NAMELESS = new ObjectId()
    const DANA = new ObjectId()
    collections.set('schools', { find: findReturning([{ _id: SCHOOL_A, name: 'תיכון אלון' }]) })
    collections.set('classes', {
      find: findReturning([
        { _id: CLASS_ID, name: 'ט׳ 1/2', school: SCHOOL_A, teachers: [NAMELESS, GUY] },
        { _id: new ObjectId(), name: 'ט׳ 3/4', school: SCHOOL_A, teachers: [DANA.toString()] },
      ]),
    })
    collections.set('users', {
      find: findReturning([
        { _id: NAMELESS },
        { _id: GUY, name: 'גיא אהרון' },
        { _id: DANA, firstName: 'דנה', name: 'דנה לוי' },
      ]),
    })

    const [school] = await listJoinableSchools()

    expect(school.classes.map((c) => [c.name, c.teacherName])).toEqual([
      ['ט׳ 1/2', 'גיא'],
      ['ט׳ 3/4', 'דנה'],
    ])
  })
})

describe('enrollStudentInClass', () => {
  let findOne: ReturnType<typeof vi.fn>
  let updateOne: ReturnType<typeof vi.fn>
  let usersUpdateOne: ReturnType<typeof vi.fn>

  beforeEach(() => {
    findOne = vi.fn()
    updateOne = vi.fn()
    usersUpdateOne = vi.fn()
    collections.set('classes', { findOne, updateOne })
    collections.set('users', { updateOne: usersUpdateOne })
    queryCourseSlugById.mockReset()
  })

  it('rejects ids that are not ObjectIds without touching the db', async () => {
    expect(await enrollStudentInClass(USER_ID, 'nope', PROFILE)).toEqual({ status: 'not_found' })
    expect(findOne).not.toHaveBeenCalled()
  })

  it('returns not_found for a missing class and writes nothing', async () => {
    findOne.mockResolvedValue(null)

    expect(await enrollStudentInClass(USER_ID, CLASS_ID.toString(), PROFILE)).toEqual({
      status: 'not_found',
    })
    expect(updateOne).not.toHaveBeenCalled()
    expect(usersUpdateOne).not.toHaveBeenCalled()
  })

  it('returns not_found when the course no longer resolves', async () => {
    findOne.mockResolvedValue({ _id: CLASS_ID, course: COURSE_ID })
    queryCourseSlugById.mockResolvedValue(null)

    expect(await enrollStudentInClass(USER_ID, CLASS_ID.toString(), PROFILE)).toEqual({
      status: 'not_found',
    })
    expect(updateOne).not.toHaveBeenCalled()
  })

  it('adds the student once and returns the course slug', async () => {
    findOne.mockResolvedValue({ _id: CLASS_ID, course: COURSE_ID })
    queryCourseSlugById.mockResolvedValue('math-9')

    const result = await enrollStudentInClass(USER_ID, CLASS_ID.toString(), PROFILE)

    expect(result).toEqual({ status: 'enrolled', courseSlug: 'math-9' })
    expect(queryCourseSlugById).toHaveBeenCalledWith(COURSE_ID.toString())
    const [filter, update] = updateOne.mock.calls[0]
    expect(filter._id).toEqual(CLASS_ID)
    expect(filter.students.$nin).toEqual([USER_ID, new ObjectId(USER_ID)])
    expect(update).toEqual({ $push: { students: new ObjectId(USER_ID) } })
  })

  it('saves the join profile and marks the user as B2B', async () => {
    findOne.mockResolvedValue({ _id: CLASS_ID, course: COURSE_ID })
    queryCourseSlugById.mockResolvedValue('math-9')

    await enrollStudentInClass(USER_ID, CLASS_ID.toString(), PROFILE)

    const [filter, update] = usersUpdateOne.mock.calls.find(([, u]) => u.$set.firstName)!
    expect(filter).toEqual({ _id: new ObjectId(USER_ID) })
    expect(update.$set).toMatchObject({
      firstName: 'נועה',
      lastName: 'כהן',
      name: 'נועה כהן',
      phone: '0501234567',
      onboardingType: 'b2b',
    })
    expect(update.$set.updatedAt).toBeInstanceOf(Date)
  })

  it("makes the class's course the student's current one", async () => {
    findOne.mockResolvedValue({ _id: CLASS_ID, course: COURSE_ID })
    queryCourseSlugById.mockResolvedValue('math-9')

    await enrollStudentInClass(USER_ID, CLASS_ID.toString(), PROFILE)

    const courseWrite = usersUpdateOne.mock.calls.find(([, u]) => u.$set.currentCourse)
    expect(courseWrite?.[0]).toEqual({ _id: new ObjectId(USER_ID) })
    expect(courseWrite?.[1].$set.currentCourse).toEqual(COURSE_ID)
  })
})

describe('findStudentClassCourseSlug', () => {
  const classesFind = (docs: unknown[]) => {
    const find = findReturning(docs)
    collections.set('classes', { find })
    return find
  }

  beforeEach(() => queryCourseSlugById.mockReset())

  it('returns the course of a class the student is on, looked up by either id form', async () => {
    const find = classesFind([{ _id: CLASS_ID, course: COURSE_ID }])
    queryCourseSlugById.mockResolvedValue('math-9')

    expect(await findStudentClassCourseSlug(USER_ID)).toBe('math-9')
    const [filter] = find.mock.calls[0] as unknown as [Record<string, { $in: unknown[] }>]
    expect(filter.students.$in).toEqual([USER_ID, new ObjectId(USER_ID)])
  })

  it('skips a class whose course is gone', async () => {
    const OTHER_COURSE = new ObjectId()
    classesFind([
      { _id: CLASS_ID, course: COURSE_ID },
      { _id: new ObjectId(), course: OTHER_COURSE },
    ])
    queryCourseSlugById.mockImplementation(async (id: string) =>
      id === OTHER_COURSE.toString() ? 'math-10' : null,
    )

    expect(await findStudentClassCourseSlug(USER_ID)).toBe('math-10')
  })

  it('returns null for an account on no class', async () => {
    classesFind([])

    expect(await findStudentClassCourseSlug(USER_ID)).toBeNull()
    expect(queryCourseSlugById).not.toHaveBeenCalled()
  })
})
