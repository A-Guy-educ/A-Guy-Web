/**
 * How well a lesson matches what the student typed, shared by the composer's
 * quick results and the course page's lesson lists.
 *
 * @fileType utility
 * @domain frontend
 */
import type { LessonSearchNode } from '../LessonListTab/lessonRoadmapTypes'

// Higher score = better match. 0 means no match. `q` is trimmed and lower-cased.
// Title is scored above slug so a lesson whose title literally contains the
// query (e.g. "test 1" for "tes") never gets buried under a lesson that only
// matches via its English slug (e.g. "coefficient-comparison-sys-tem"). Slug
// stays in the haystack because Hebrew-titled lessons often rely on their
// English slug for cross-language search ("summ" → slug "2025-summer").
// Stem fallback requires q.length >= 4 so stems are always >= 3 chars — a
// 2-char stem (e.g. "קיץ" → "קי", "tes" → "te") matched far too much.
export function scoreLessonMatch(node: LessonSearchNode, q: string): number {
  if (String(node.displayIndex) === q) return 100
  const title = (node.lesson.title ?? '').toLowerCase()
  const slug = (node.lesson.slug ?? '').toLowerCase().replace(/[-_]+/g, ' ')
  if (title.includes(q)) return 90
  if (slug.includes(q)) return 50
  if (q.length >= 4) {
    const stem = q.slice(0, -1)
    if (title.includes(stem)) return 40
    if (slug.includes(stem)) return 20
  }
  return 0
}

/** The nodes matching `query`, best first (course order on ties). */
export function matchLessons(
  nodes: LessonSearchNode[],
  query: string,
  limit: number,
): LessonSearchNode[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return nodes
    .map((node, index) => ({ node, index, score: scoreLessonMatch(node, q) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((entry) => entry.node)
}
