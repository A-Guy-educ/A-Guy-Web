import { describe, expect, it } from 'vitest'

import { groupClassLessons } from '@/app/(frontend)/courses/[courseSlug]/_components/CourseHub/groupClassLessons'
import { buildLessonSearchNodes } from '@/app/(frontend)/courses/[courseSlug]/_components/LessonListTab/buildLessonSearchNodes'
import type { Chapter, Lesson } from '@/infra/types/content'

const chapter = (id: string, order: number) =>
  ({ id, slug: id, title: `Chapter ${id}`, order }) as unknown as Chapter
const lesson = (id: string, chapterId: string, type: string, order: number, extra = {}) =>
  ({ id, slug: id, title: id, chapter: chapterId, type, order, ...extra }) as unknown as Lesson

describe('groupClassLessons', () => {
  const chapters = [chapter('b', 2), chapter('a', 1), chapter('empty', 3)]

  it('lists chapters in course order, learning before practice within each', () => {
    const nodes = buildLessonSearchNodes({
      chapters,
      lessons: [
        lesson('b-practice', 'b', 'practice', 1),
        lesson('b-learn', 'b', 'learning', 1),
        lesson('a-learn-2', 'a', 'learning', 2),
        lesson('a-learn-1', 'a', 'learning', 1),
      ],
    })

    const groups = groupClassLessons(chapters, nodes)

    expect(groups.map((g) => [g.title, g.nodes.map((n) => n.lesson.id)])).toEqual([
      ['Chapter a', ['a-learn-1', 'a-learn-2']],
      ['Chapter b', ['b-learn', 'b-practice']],
    ])
  })

  it('leaves out lessons still coming soon', () => {
    const nodes = buildLessonSearchNodes({
      chapters,
      lessons: [
        lesson('open', 'a', 'learning', 1),
        lesson('soon', 'a', 'learning', 2, { contentStatus: 'soon' }),
      ],
    })

    const [group] = groupClassLessons(chapters, nodes)

    expect(group.nodes.map((n) => n.lesson.id)).toEqual(['open'])
  })
})
