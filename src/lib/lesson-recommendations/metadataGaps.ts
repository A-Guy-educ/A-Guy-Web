/**
 * What a course still lacks for the recommender (spec section 10, step א):
 * lessons with no parent topic, subtopic or plan slot, and learning and
 * practice lessons with no partner on the same subtopic. Pure, so the report
 * script and its tests share it.
 *
 * @fileType utility
 * @domain lessons
 * @ai-summary Finds lessons missing recommender metadata and unlinked learning / practice lessons
 */

import type { RecLesson } from './types'

export type MetadataField = 'parentTopic' | 'subtopic' | 'recommendedTiming'

export interface GapLesson {
  id: string
  title: string
  chapterTitle: string
}

export interface MetadataGaps {
  missing: Array<GapLesson & { fields: MetadataField[] }>
  /** Learning lessons whose subtopic no practice lesson covers. */
  learningWithoutPractice: Array<GapLesson & { subtopic: string }>
  /** Practice lessons whose subtopic no learning lesson teaches. */
  practiceWithoutLearning: Array<GapLesson & { subtopic: string }>
}

type ReportLesson = RecLesson & { title: string; chapterTitle: string }

const covers = (lesson: RecLesson, subtopic: string) =>
  lesson.subtopic === subtopic || lesson.relatedSubtopics.includes(subtopic)

export function findMetadataGaps(lessons: readonly ReportLesson[]): MetadataGaps {
  const ofType = (type: RecLesson['type']) => lessons.filter((l) => l.type === type)
  const describe = ({ id, title, chapterTitle }: ReportLesson): GapLesson => ({
    id,
    title,
    chapterTitle,
  })
  const unpaired = (from: RecLesson['type'], partner: RecLesson['type']) =>
    ofType(from).flatMap((lesson) =>
      lesson.subtopic !== null &&
      !ofType(partner).some((other) => covers(other, lesson.subtopic as string))
        ? [{ ...describe(lesson), subtopic: lesson.subtopic }]
        : [],
    )

  return {
    missing: lessons.flatMap((lesson) => {
      const fields: MetadataField[] = [
        ...(lesson.parentTopic ? [] : (['parentTopic'] as const)),
        // Exam lessons span several subtopics, so they need none.
        ...(lesson.subtopic || lesson.type === 'exam' ? [] : (['subtopic'] as const)),
        ...(lesson.week !== null ? [] : (['recommendedTiming'] as const)),
      ]
      return fields.length > 0 ? [{ ...describe(lesson), fields }] : []
    }),
    learningWithoutPractice: unpaired('learning', 'practice'),
    practiceWithoutLearning: unpaired('practice', 'learning'),
  }
}
