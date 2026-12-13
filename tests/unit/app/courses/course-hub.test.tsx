// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'

import { pickContinueLesson } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/pickContinueLesson'
import { pickMainLesson } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/pickMainLesson'
import { pickUpcomingLessons } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/pickUpcomingLessons'
import { rankModeLessons } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/rankModeLessons'
import type { LessonSearchNode } from '@/app/(frontend)/courses/[courseSlug]/_components/LessonListTab/lessonRoadmapTypes'
import type { Lesson } from '@/infra/types/content'

function node(
  id: string,
  lessonType: LessonSearchNode['lessonType'] = 'learning',
): LessonSearchNode {
  return {
    lesson: { id, title: id, slug: id } as unknown as Lesson,
    chapterSlug: 'ch',
    displayIndex: 1,
    lessonType,
  }
}

const nodes = [node('l1'), node('l2'), node('p1', 'practice'), node('l3'), node('l4')]
const progress = (entries: Record<string, number>) =>
  Object.fromEntries(
    Object.entries(entries).map(([id, percent]) => [id, { completed: 0, total: 1, percent }]),
  )

describe('pickContinueLesson', () => {
  it('returns null for a student with no progress', () => {
    expect(pickContinueLesson(nodes, {})).toBeNull()
  })

  it('prefers the learning lesson that is part-way done', () => {
    expect(pickContinueLesson(nodes, progress({ l1: 100, l3: 40 }))?.lesson.id).toBe('l3')
  })

  it('otherwise picks the next unfinished lesson after the last finished one', () => {
    expect(pickContinueLesson(nodes, progress({ l1: 100, l2: 100 }))?.lesson.id).toBe('l3')
  })

  it('goes back to the lesson opened last, even with nothing answered in it', () => {
    const opened = {
      ...progress({ l1: 100, l3: 40 }),
      l2: { completed: 0, total: 1, percent: 0, lastOpenedAt: '2026-11-20T10:00:00.000Z' },
      p1: { completed: 0, total: 1, percent: 0, lastOpenedAt: '2026-11-21T09:00:00.000Z' },
      l4: { completed: 1, total: 1, percent: 100, lastOpenedAt: '2026-11-22T09:00:00.000Z' },
    }
    // l4 is finished, so the practice lesson opened after l2 wins.
    expect(pickContinueLesson(nodes, opened)?.lesson.id).toBe('p1')
  })

  it('ignores practice progress and returns null when everything is done', () => {
    expect(pickContinueLesson(nodes, progress({ p1: 50 }))).toBeNull()
    expect(pickContinueLesson(nodes, progress({ l1: 100, l2: 100, l3: 100, l4: 100 }))).toBeNull()
  })
})

function chapterNode(
  id: string,
  chapterSlug: string,
  lessonType: LessonSearchNode['lessonType'] = 'learning',
): LessonSearchNode {
  return { ...node(id, lessonType), chapterSlug, chapterTitle: `פרק ${chapterSlug}` }
}

// Two chapters mixing learning and practice (as in the real courses), then an exams chapter.
const course = [
  chapterNode('a1', 'a'),
  chapterNode('a2', 'a'),
  chapterNode('a3', 'a'),
  chapterNode('b1', 'b'),
  chapterNode('b2', 'b'),
  chapterNode('b3', 'b'),
  chapterNode('ap1', 'a', 'practice'),
  chapterNode('ap2', 'a', 'practice'),
  chapterNode('bp1', 'b', 'practice'),
  chapterNode('e1', 'exams', 'exam'),
  chapterNode('e2', 'exams', 'exam'),
]
const ids = (list: LessonSearchNode[]) => list.map((n) => n.lesson.id)

describe('pickMainLesson', () => {
  it('asks what the class is on when there is nothing to go on', () => {
    expect(pickMainLesson(course, {}, null)).toEqual({ state: 'unknown', node: null })
  })

  it('continues the lesson part-way done, or moves to the next one', () => {
    const continuing = pickMainLesson(course, progress({ a1: 100, a2: 60 }), null)
    expect([continuing.state, continuing.node?.lesson.id]).toEqual(['continue', 'a2'])
    const next = pickMainLesson(course, progress({ a1: 100, a2: 100 }), null)
    expect([next.state, next.node?.lesson.id]).toEqual(['next', 'a3'])
  })

  it("follows the class's chapter until a lesson is opened after choosing it", () => {
    const opened = {
      a1: { completed: 0, total: 1, percent: 40, lastOpenedAt: '2026-12-01T10:00:00.000Z' },
    }
    const choice = { chapterSlug: 'b', setAt: '2026-12-02T10:00:00.000Z' }
    const byClass = pickMainLesson(course, opened, choice)
    expect([byClass.state, byClass.node?.lesson.id]).toEqual(['class', 'b1'])

    const later = { a1: { ...opened.a1, lastOpenedAt: '2026-12-03T10:00:00.000Z' } }
    expect(pickMainLesson(course, later, choice).state).toBe('continue')
  })
})

describe('pickUpcomingLessons', () => {
  it('mixes the next learning lessons with practice from their chapters, then an exam', () => {
    const main = course[0] // a1
    const list = pickUpcomingLessons({ nodes: course, progress: {}, anchor: main, examSoon: false })
    expect(ids(list)).toEqual(['a2', 'ap1', 'a3', 'ap2', 'b1', 'b2', 'bp1', 'e1', 'b3'])
  })

  it('brings exams forward when an exam is coming and leaves out finished lessons', () => {
    const main = course[0]
    const list = pickUpcomingLessons({
      nodes: course,
      progress: progress({ a2: 100, ap1: 100 }),
      anchor: main,
      examSoon: true,
    })
    expect(ids(list).slice(0, 3)).toEqual(['a3', 'ap2', 'e1'])
    expect(ids(list)).not.toContain('a2')
    expect(ids(list)).not.toContain('a1')
  })

  it('starts from the course start without a main lesson, and skips "coming soon"', () => {
    const soon = chapterNode('a2', 'a')
    soon.lesson = { ...soon.lesson, contentStatus: 'soon' } as Lesson
    const nodesWithSoon = course.map((n) => (n.lesson.id === 'a2' ? soon : n))
    const list = pickUpcomingLessons({
      nodes: nodesWithSoon,
      progress: {},
      anchor: null,
      examSoon: false,
    })
    expect(ids(list).slice(0, 2)).toEqual(['a1', 'ap1'])
    expect(ids(list)).not.toContain('a2')
  })
})

describe('rankModeLessons', () => {
  it('leads with the main lesson, then lessons begun, then the chapters ahead', () => {
    const main = course[3] // b1
    const ranked = rankModeLessons({
      nodes: course,
      progress: progress({ a1: 100, a3: 30 }),
      type: 'learning',
      anchor: main,
    })
    expect(ids(ranked)).toEqual(['b1', 'a3', 'b2', 'b3', 'a2', 'a1'])
  })
})
