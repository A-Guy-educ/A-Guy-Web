export type CourseTab = 'learn' | 'practice' | 'ask' | 'exams'

/**
 * Per-type accents for the stats and study pages: the activity colors, the
 * same as on the course page. Ask is where homework is solved, so it takes
 * the homework color.
 */
export const TAB_COLORS: Record<CourseTab, { text: string; stroke: string }> = {
  learn: { text: 'hsl(var(--activity-learn))', stroke: 'hsl(var(--activity-learn))' },
  practice: { text: 'hsl(var(--activity-practice))', stroke: 'hsl(var(--activity-practice))' },
  exams: { text: 'hsl(var(--activity-exam))', stroke: 'hsl(var(--activity-exam))' },
  ask: { text: 'hsl(var(--activity-homework))', stroke: 'hsl(var(--activity-homework))' },
}
