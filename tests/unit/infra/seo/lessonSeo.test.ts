import { describe, expect, it } from 'vitest'

import {
  MAX_DESCRIPTION_LENGTH,
  chapterMetaDescription,
  courseMetaDescription,
  lessonMetaDescription,
} from '@/infra/seo/contentDescriptions'
import { lessonPageTitle } from '@/infra/seo/lessonPageTitle'
import { lessonStructuredData } from '@/infra/seo/lessonStructuredData'
import { toPlainText, truncateAtWord } from '@/infra/seo/plainText'
import type { Chapter, Course, Lesson } from '@/infra/types/content'
import { serializeJsonLd } from '@/ui/web/seo/JsonLd'

const course: Course = {
  id: 'c1',
  title: "כיתה ח' - מתקדם ",
  slug: 'course-8',
  courseLabel: 'חטיבה',
}
const chapter: Chapter = { id: 'ch1', title: 'פונקציות', slug: 'course-8' }
const lesson: Lesson = { id: 'l1', title: 'מציאת שיפוע ומשוואת ישר', topic: 'ישרים' }

const describeLesson = (overrides: Partial<Lesson>, accessType: 'free' | 'paid' = 'free') =>
  lessonMetaDescription({ lesson: { ...lesson, ...overrides }, course, accessType })

describe('toPlainText', () => {
  it('drops tags and entities', () => {
    expect(
      toPlainText('<p>למידה,&nbsp;תרגול&nbsp;ובחינות</p><p>&quot;כן&quot; &#39;לא&#39;</p>'),
    ).toBe('למידה, תרגול ובחינות "כן" \'לא\'')
  })

  it('turns math into readable text', () => {
    expect(toPlainText('$\\sin(2x-30^\\circ)=\\frac{\\sqrt{2}}{2}$?')).toBe('sin(2x-30°)=√2/2?')
    expect(toPlainText('מתי $x < 3$ ומתי $x > 5$')).toBe('מתי x < 3 ומתי x > 5')
  })

  it.each([
    ['$\\frac{x^{2}-1}{x+1}$', '(x^2-1)/(x+1)'],
    ['$\\frac{1}{\\sqrt{x^{2}+1}}$', '1/(√(x^2+1))'],
    ['$x=\\pm 3$', 'x=± 3'],
    ['$x\\neq 2$', 'x≠ 2'],
    ['\\(x^2\\)', 'x^2'],
  ])('leaves no LaTeX behind: %s', (latex, text) => {
    expect(toPlainText(latex)).toBe(text)
  })

  it('keeps an inequality that looks like a tag', () => {
    expect(toPlainText('מצאו מתי $a<b$ וגם $c>d$')).toBe('מצאו מתי a<b וגם c>d')
  })

  it('leaves entities it does not know as they are', () => {
    expect(toPlainText('&foo; &#99999999;')).toBe('&foo; &#99999999;')
  })

  it('is empty for an empty rich-text field', () => {
    expect(toPlainText('<p></p>')).toBe('')
    expect(toPlainText(null)).toBe('')
  })
})

describe('truncateAtWord', () => {
  it('keeps text that fits', () => {
    expect(truncateAtWord('abc def', 7)).toBe('abc def')
  })

  it('cuts at a word boundary within the limit', () => {
    expect(truncateAtWord('one two, three four', 12)).toBe('one two…')
    expect(truncateAtWord('x'.repeat(30), 10)).toHaveLength(10)
  })
})

describe('lessonMetaDescription', () => {
  it('prefers meta.description, then description, intro and objective', () => {
    const all = {
      meta: { description: 'מטא' },
      description: '<p>תיאור</p>',
      intro: 'מבוא',
      lessonObjective: 'מטרה',
    }
    expect(describeLesson(all)).toBe('מטא')
    expect(describeLesson({ ...all, meta: null })).toBe('תיאור')
    expect(describeLesson({ ...all, meta: null, description: '<p></p>' })).toBe('מבוא')
    expect(describeLesson({ lessonObjective: 'מטרה' })).toBe('מטרה')
  })

  it('falls back to a Hebrew sentence from title, topic and course', () => {
    const description = describeLesson({})
    expect(description).toBe(
      "מציאת שיפוע ומשוואת ישר, בנושא ישרים, מתוך הקורס כיתה ח' - מתקדם. למידה מונחית, בקצב שלך, ב-A-Guy.",
    )
    expect(description).not.toContain('Lesson:')
  })

  it('does not repeat a topic the title already says', () => {
    expect(describeLesson({ title: 'פונקציה ריבועית', topic: 'פונקציה ריבועית' })).not.toContain(
      'בנושא',
    )
  })

  it('stays within the length limit', () => {
    expect(describeLesson({ intro: 'מילה '.repeat(80) }).length).toBeLessThanOrEqual(
      MAX_DESCRIPTION_LENGTH,
    )
  })

  it("does not put a paid lesson's landing copy in the snippet", () => {
    const description = describeLesson({ intro: 'מבוא', lessonObjective: 'מטרה' }, 'paid')
    expect(description).toContain('מתוך הקורס')
    expect(description).not.toContain('מבוא')
  })
})

describe('chapter and course descriptions', () => {
  it('use the stored description when there is one', () => {
    expect(chapterMetaDescription({ ...chapter, description: '<p>על הפרק</p>' }, course)).toBe(
      'על הפרק',
    )
    expect(courseMetaDescription({ ...course, description: '<p>על&nbsp;הקורס</p>' })).toBe(
      'על הקורס',
    )
  })

  it('fall back to Hebrew', () => {
    expect(chapterMetaDescription(chapter, course)).toMatch(/^פונקציות: .*כיתה ח' - מתקדם\./)
    expect(courseMetaDescription({ ...course, description: '' })).toMatch(/^כיתה ח' - מתקדם: /)
  })
})

describe('lessonPageTitle', () => {
  const tenth: Course = { ...course, title: 'כיתה י - 4 יח"ל' }
  const withMeta = (title: string) => ({ ...lesson, meta: { title } })

  it('shows the brand and the grade once', () => {
    expect(
      lessonPageTitle(withMeta('פונקציית פולינום – חקירה – כיתה י׳ – 4 יח״ל | A‑Guy'), tenth),
    ).toBe('פונקציית פולינום – חקירה – כיתה י׳ – 4 יח״ל')
  })

  it.each(['ברנולי – שאלון 571 | A‑Guy', 'הבנת השבר – יסודי | A-Guy'])(
    'treats an exam number or school level as the grade: %s',
    (title) => {
      expect(lessonPageTitle(withMeta(title), tenth)).toBe(title.split(' | ')[0])
    },
  )

  it('does not take a word that only contains a level for one', () => {
    expect(lessonPageTitle(withMeta('חישובים יסודיים | A‑Guy'), tenth)).toBe(
      'חישובים יסודיים - כיתה י - 4 יח"ל',
    )
  })

  it('adds the course when meta.title names no grade', () => {
    expect(lessonPageTitle(withMeta('ברנולי | A‑Guy'), tenth)).toBe('ברנולי - כיתה י - 4 יח"ל')
  })

  it('keeps a "|" that is not the brand', () => {
    expect(lessonPageTitle(withMeta('ערך מוחלט |x| – כיתה י׳'), tenth)).toBe(
      'ערך מוחלט |x| – כיתה י׳',
    )
  })

  it('is lesson and course when there is no meta.title', () => {
    expect(lessonPageTitle(lesson, course)).toBe("מציאת שיפוע ומשוואת ישר - כיתה ח' - מתקדם")
  })
})

describe('lessonStructuredData', () => {
  const build = (overrides: Partial<Lesson> = {}, accessType: 'mandatory' | 'paid' = 'mandatory') =>
    lessonStructuredData({
      lesson: { ...lesson, ...overrides },
      chapter,
      course,
      accessType,
      description: 'תיאור',
      coursePath: '/courses/course-8',
      chapterPath: '/courses/course-8/chapters/course-8',
      lessonPath: '/courses/course-8/chapters/course-8/lessons/slope',
    })['@graph']

  it('lists course, chapter and lesson as breadcrumbs with absolute URLs', () => {
    const [breadcrumbs] = build()
    expect(breadcrumbs).toMatchObject({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { position: 1, name: "כיתה ח' - מתקדם", item: 'https://www.aguy.co.il/courses/course-8' },
        { position: 2, name: 'פונקציות' },
        {
          position: 3,
          item: 'https://www.aguy.co.il/courses/course-8/chapters/course-8/lessons/slope',
        },
      ],
    })
  })

  it('describes the lesson', () => {
    expect(build()[1]).toEqual({
      '@type': 'LearningResource',
      name: 'מציאת שיפוע ומשוואת ישר',
      description: 'תיאור',
      url: 'https://www.aguy.co.il/courses/course-8/chapters/course-8/lessons/slope',
      inLanguage: 'he',
      isAccessibleForFree: true,
      educationalLevel: 'חטיבה',
      about: { '@type': 'Thing', name: 'ישרים' },
    })
  })

  it('leaves out facts the lesson does not have, and marks paid lessons', () => {
    const [, resource] = build({ topic: null }, 'paid')
    expect(resource).not.toHaveProperty('about')
    expect(resource).toMatchObject({ isAccessibleForFree: false })
  })

  it('is escaped so Admin text cannot close the script tag', () => {
    const json = serializeJsonLd({ name: '</script><b>' })
    expect(json).not.toContain('<')
    expect(JSON.parse(json)).toEqual({ name: '</script><b>' })
  })
})
