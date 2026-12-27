import { NextRequest } from 'next/server'
import { ObjectId } from 'mongodb'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { getWebUser, findOne } = vi.hoisted(() => ({
  getWebUser: vi.fn(),
  findOne: vi.fn(),
}))

vi.mock('@/infra/web-api/mongo-payload', () => ({ getWebUser }))
vi.mock('@/infra/db/content-db', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/infra/db/content-db')>()
  return { ...actual, getContentDb: async () => ({ collection: () => ({ findOne }) }) }
})

import { GET as listClasses } from '@/app/api/teacher/classes/route'
import { GET as classProgress } from '@/app/api/teacher/classes/[id]/progress/route'
import { buildClassProgress } from '@/server/services/teacher-dashboard/class-progress-shape'
import { orderLessonsByCourse } from '@/server/services/teacher-dashboard/course-lesson-order'
import { canViewClass } from '@/server/services/teacher-dashboard/teacher-class-access'

const CLASS_ID = '64c000000000000000000001'
const TEACHER_A = '64c0000000000000000000aa'
const TEACHER_B = '64c0000000000000000000bb'
const TENANT = '64c0000000000000000000ff'

function request(path: string) {
  return new NextRequest(`https://api.aguy.co.il${path}`)
}

function progressFor(id = CLASS_ID) {
  return classProgress(request(`/api/teacher/classes/${id}/progress`), {
    params: Promise.resolve({ id }),
  })
}

describe('teacher dashboard authz', () => {
  beforeEach(() => {
    getWebUser.mockReset()
    findOne.mockReset()
  })

  it('401s without a session', async () => {
    getWebUser.mockResolvedValue(null)
    expect((await listClasses(request('/api/teacher/classes'))).status).toBe(401)
    expect((await progressFor()).status).toBe(401)
  })

  it.each(['student', 'advanced-content-editor'])('403s a %s', async (role) => {
    getWebUser.mockResolvedValue({ id: TEACHER_A, role })
    expect((await listClasses(request('/api/teacher/classes'))).status).toBe(403)
    expect((await progressFor()).status).toBe(403)
    expect(findOne).not.toHaveBeenCalled()
  })

  it("404s a teacher reading another teacher's class", async () => {
    getWebUser.mockResolvedValue({ id: TEACHER_B, role: 'teacher', tenant: TENANT })
    findOne.mockResolvedValue({
      _id: new ObjectId(CLASS_ID),
      name: '7A',
      teachers: [new ObjectId(TEACHER_A)],
      students: [],
      tenant: new ObjectId(TENANT),
    })
    expect((await progressFor()).status).toBe(404)
  })

  it('404s a missing class', async () => {
    getWebUser.mockResolvedValue({ id: TEACHER_A, role: 'teacher' })
    findOne.mockResolvedValue(null)
    expect((await progressFor()).status).toBe(404)
  })

  describe('canViewClass', () => {
    const classDoc = { teachers: [new ObjectId(TEACHER_A)], tenant: new ObjectId(TENANT) }

    it('allows a listed teacher in the same tenant', () => {
      expect(canViewClass({ id: TEACHER_A, role: 'teacher', tenantId: TENANT }, classDoc)).toBe(
        true,
      )
    })

    it('rejects an unlisted teacher', () => {
      expect(canViewClass({ id: TEACHER_B, role: 'teacher', tenantId: TENANT }, classDoc)).toBe(
        false,
      )
    })

    it('rejects a listed teacher from another tenant', () => {
      const other = '64c0000000000000000000ee'
      expect(canViewClass({ id: TEACHER_A, role: 'teacher', tenantId: other }, classDoc)).toBe(
        false,
      )
    })

    it('rejects a non-teacher even if listed', () => {
      expect(canViewClass({ id: TEACHER_A, role: 'student', tenantId: TENANT }, classDoc)).toBe(
        false,
      )
    })

    it('allows admins on any class', () => {
      expect(canViewClass({ id: TEACHER_B, role: 'admin', tenantId: null }, classDoc)).toBe(true)
    })
  })
})

describe('buildClassProgress', () => {
  const lessons = [
    {
      id: 'L1',
      title: 'Fractions',
      questions: [
        { exerciseId: 'E1', blockId: 'q1' },
        { exerciseId: 'E1', blockId: 'q2' },
        { exerciseId: 'E2', blockId: 'q1' },
      ],
    },
    { id: 'L2', title: 'Decimals', type: 'exam' as const, questions: [] },
  ]

  const result = buildClassProgress({
    classId: CLASS_ID,
    className: '7A',
    lessons,
    students: [
      { id: 'S1', name: 'Dana' },
      { id: 'S2', name: 'Noa' },
    ],
    progressDocs: [
      {
        user: 'S1',
        gradeLevel: 'default',
        progressRecords: [
          { recordType: 'lesson', recordId: 'L1', status: 'in_progress', timeSpentSeconds: 150 },
        ],
      },
      {
        user: 'S1',
        gradeLevel: 'grade-7',
        progressRecords: [{ recordType: 'lesson', recordId: 'L1', status: 'completed' }],
      },
    ],
    attempts: [
      {
        user: 'S1',
        lesson: 'L1',
        exercise: 'E1',
        block: 'q1',
        solved: true,
        wrongCount: 2,
        hintCount: 1,
      },
      { user: 'S1', lesson: 'L1', exercise: 'E1', block: 'q2', wrongCount: 1, explanationCount: 1 },
      { user: 'S2', lesson: 'L1', exercise: 'E2', block: 'q1', hintCount: 1 },
    ],
  })

  it('lists every lesson with its question count and type, learning when untyped', () => {
    expect(result.lessons).toEqual([
      {
        id: 'L1',
        title: 'Fractions',
        questionCount: 3,
        exerciseCount: 0,
        chapterId: null,
        type: 'learning',
      },
      {
        id: 'L2',
        title: 'Decimals',
        questionCount: 0,
        exerciseCount: 0,
        chapterId: null,
        type: 'exam',
      },
    ])
    expect(result.chapters).toEqual([])
  })

  it('merges status across buckets and takes minutes from the default bucket', () => {
    const lesson = result.students[0].lessons.L1
    expect(lesson.status).toBe('completed')
    expect(lesson.minutes).toBe(2.5)
  })

  it('reports solved / unsolved / unseen per question, including unseen ones', () => {
    expect(result.students[0].lessons.L1.questions).toEqual([
      { id: 'E1:q1', status: 'solved', mistakes: 2, hints: 1, explanations: 0 },
      { id: 'E1:q2', status: 'unsolved', mistakes: 1, hints: 0, explanations: 1 },
      { id: 'E2:q1', status: 'unseen', mistakes: 0, hints: 0, explanations: 0 },
    ])
  })

  it('omits lessons a student never started', () => {
    expect(Object.keys(result.students[0].lessons)).toEqual(['L1'])
    // S2 only has an attempt row → in_progress, no time recorded.
    expect(result.students[1].lessons.L1).toMatchObject({ status: 'in_progress', minutes: 0 })
    expect(result.students[1].lessons.L2).toBeUndefined()
  })
})

describe('buildClassProgress exercise completion', () => {
  // E1 has two answer sections, E2 one, E3 is display-only and never counts.
  const lesson = {
    id: 'L1',
    title: 'Roots',
    chapterId: 'C1',
    questions: [
      { exerciseId: 'E1', blockId: 'a' },
      { exerciseId: 'E1', blockId: 'b' },
      { exerciseId: 'E2', blockId: 'c' },
    ],
    sections: [
      { id: 'E1:0', exerciseId: 'E1', blockIds: ['a'] },
      { id: 'E1:1', exerciseId: 'E1', blockIds: ['b'] },
      { id: 'E2:0', exerciseId: 'E2', blockIds: ['c'] },
      { id: 'E3:0', exerciseId: 'E3', blockIds: [] },
    ],
  }
  const attempt = (user: string, exercise: string, block: string, extra = {}) => ({
    user,
    lesson: 'L1',
    exercise,
    block,
    ...extra,
  })

  const result = buildClassProgress({
    classId: CLASS_ID,
    className: '10B',
    lessons: [lesson],
    chapters: [{ id: 'C1', title: 'Quadratics', number: 3 }],
    students: [
      { id: 'S1', name: 'Dana' },
      { id: 'S2', name: 'Noa' },
      { id: 'S3', name: 'Lior' },
    ],
    progressDocs: [],
    attempts: [
      // S1 answered every section — one of them wrong, one self-checked.
      attempt('S1', 'E1', 'a', { solved: true }),
      attempt('S1', 'E1', 'b', { wrongCount: 1 }),
      attempt('S1', 'E2', 'c', { selfChecked: true }),
      // S2 finished E1 but left E2 skipped.
      attempt('S2', 'E1', 'a', { solved: true }),
      attempt('S2', 'E1', 'b', { solved: true }),
      // S3 only clicked a hint — that isn't an answer.
      attempt('S3', 'E1', 'a', { hintCount: 1 }),
    ],
  })
  const [s1, s2, s3] = result.students.map((s) => s.lessons.L1)

  it('counts only exercises with a section to answer', () => {
    expect(result.lessons[0]).toMatchObject({ exerciseCount: 2, chapterId: 'C1' })
    expect(result.chapters).toEqual([{ id: 'C1', title: 'Quadratics', number: 3 }])
  })

  it('marks a lesson completed once every exercise is answered', () => {
    expect(s1).toMatchObject({ status: 'completed', exercisesDone: 2 })
  })

  it('keeps a lesson in progress while an exercise has a skipped section', () => {
    expect(s2).toMatchObject({ status: 'in_progress', exercisesDone: 1 })
    expect(s3).toMatchObject({ status: 'in_progress', exercisesDone: 0 })
  })
})

describe('orderLessonsByCourse', () => {
  it('orders like the course page: chapter order (unordered last), then lesson order', () => {
    const { chapters, lessons } = orderLessonsByCourse(
      [
        { id: 'C-none', title: 'Appendix', order: null },
        { id: 'C2', title: 'Second', order: 2 },
        { id: 'C-empty', title: 'Empty', order: 1.5 },
        { id: 'C1', title: 'First', order: 1 },
      ],
      [
        { id: 'a', chapterId: 'C-none', order: 1 },
        { id: 'b', chapterId: 'C2', order: 2 },
        { id: 'c', chapterId: 'C2', order: 1 },
        { id: 'd', chapterId: 'C1', order: null },
        { id: 'e', chapterId: 'C1', order: 5 },
      ],
    )
    expect(lessons.map((l) => l.id)).toEqual(['e', 'd', 'c', 'b', 'a'])
    // The empty chapter is left out but still takes up number 2, as on the course page.
    expect(chapters).toEqual([
      { id: 'C1', title: 'First', number: 1 },
      { id: 'C2', title: 'Second', number: 3 },
      { id: 'C-none', title: 'Appendix', number: 4 },
    ])
  })

  it('keeps lessons whose chapter is not listed, last and ungrouped', () => {
    const { chapters, lessons } = orderLessonsByCourse(
      [{ id: 'C1', title: 'First', order: 1 }],
      [
        { id: 'gone', chapterId: 'C-deleted', order: 1 },
        { id: 'loose', chapterId: null, order: 2 },
        { id: 'a', chapterId: 'C1', order: 1 },
      ],
    )
    expect(lessons).toEqual([
      { id: 'a', chapterId: 'C1', order: 1 },
      { id: 'gone', chapterId: null, order: 1 },
      { id: 'loose', chapterId: null, order: 2 },
    ])
    expect(chapters).toEqual([{ id: 'C1', title: 'First', number: 1 }])
  })
})
