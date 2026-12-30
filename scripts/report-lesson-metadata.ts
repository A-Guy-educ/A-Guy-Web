/**
 * Lesson metadata gap report for the lesson recommender (spec section 10,
 * step א). Read-only: lists, per course, the published lessons missing a
 * parent topic, subtopic or plan slot, and learning / practice lessons with
 * no partner on their subtopic.
 *
 * Run: pnpm tsx scripts/report-lesson-metadata.ts [--course <slug>]
 * Against a non-local database also set ALLOW_LIVE=1.
 */

import { config } from 'dotenv'
import { MongoClient, type Document } from 'mongodb'
import { resolve } from 'path'

import { findMetadataGaps } from '@/lib/lesson-recommendations/metadataGaps'
import { weekOfTiming } from '@/lib/lesson-recommendations/schoolWeek'
import { getEffectiveLessonType } from '@/server/constants/lesson-types'
import { pickRecommendedTiming } from '@/server/constants/recommended-timing'

config({ path: resolve(process.cwd(), '.env.local') })
config({ path: resolve(process.cwd(), '.env') })

const DATABASE_URL = process.env.DATABASE_URL
if (!DATABASE_URL) {
  console.error('DATABASE_URL is required')
  process.exit(1)
}
const isLocal = /localhost|127\.0\.0\.1|mongo:/.test(DATABASE_URL)
if (!isLocal && process.env.ALLOW_LIVE !== '1') {
  console.error('Refusing to read a non-local database without ALLOW_LIVE=1')
  process.exit(1)
}

const courseArg = process.argv.indexOf('--course')
const onlySlug = courseArg >= 0 ? process.argv[courseArg + 1] : undefined
const PUBLISHED = { status: 'published', isActive: true }

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : null)
const texts = (value: unknown) =>
  Array.isArray(value) ? value.map(text).filter((v): v is string => v !== null) : []
const byOrder = (a: Document, b: Document) =>
  (typeof a.order === 'number' ? a.order : Infinity) -
  (typeof b.order === 'number' ? b.order : Infinity)

async function main() {
  const client = new MongoClient(DATABASE_URL as string)
  await client.connect()
  try {
    const db = client.db()
    const courses = await db
      .collection('courses')
      .find({ ...PUBLISHED, ...(onlySlug ? { slug: onlySlug } : {}) })
      .sort({ order: 1 })
      .toArray()

    for (const course of courses) {
      const chapters = (
        await db
          .collection('chapters')
          .find({ ...PUBLISHED, course: course._id })
          .toArray()
      ).sort(byOrder)
      const chapterTitles = new Map(chapters.map((c) => [String(c._id), text(c.title) ?? '']))
      const lessonDocs = await db
        .collection('lessons')
        .find({ ...PUBLISHED, chapter: { $in: chapters.map((c) => c._id) } })
        .toArray()
      const chapterRank = new Map(chapters.map((c, i) => [String(c._id), i]))
      const lessons = lessonDocs
        .sort(
          (a, b) =>
            (chapterRank.get(String(a.chapter)) ?? 0) - (chapterRank.get(String(b.chapter)) ?? 0) ||
            byOrder(a, b),
        )
        .map((doc, order) => {
          const timing = pickRecommendedTiming(doc)
          return {
            id: String(doc._id),
            title: text(doc.title) ?? '',
            chapterTitle: chapterTitles.get(String(doc.chapter)) ?? '',
            type: getEffectiveLessonType(doc.type),
            parentTopic: text(doc.parentTopic),
            subtopic: text(doc.subtopic),
            relatedSubtopics: texts(doc.relatedSubtopics),
            topic: String(doc.chapter),
            week: timing ? weekOfTiming(timing) : null,
            order,
            openable: true,
          }
        })

      const gaps = findMetadataGaps(lessons)
      console.log(
        `\n## ${text(course.title) ?? course.slug} (${course.slug}) — ${lessons.length} lessons`,
      )
      console.log(
        `Parallel topics: ${texts(course.parallelTopics).join(', ') || '(not set: algebra, geometry)'}`,
      )
      console.log(`\n### Missing fields (${gaps.missing.length})`)
      for (const gap of gaps.missing) {
        console.log(`- ${gap.id} | ${gap.chapterTitle} | ${gap.title} | ${gap.fields.join(', ')}`)
      }
      console.log(
        `\n### Learning with no practice on its subtopic (${gaps.learningWithoutPractice.length})`,
      )
      for (const gap of gaps.learningWithoutPractice) {
        console.log(`- ${gap.id} | ${gap.chapterTitle} | ${gap.title} | ${gap.subtopic}`)
      }
      console.log(
        `\n### Practice with no learning on its subtopic (${gaps.practiceWithoutLearning.length})`,
      )
      for (const gap of gaps.practiceWithoutLearning) {
        console.log(`- ${gap.id} | ${gap.chapterTitle} | ${gap.title} | ${gap.subtopic}`)
      }
    }
  } finally {
    await client.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
