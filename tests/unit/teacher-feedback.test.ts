/**
 * The teacher's line about the student's last lesson on the course page (the
 * feedback and motivation spec): which kind of sentence, which sentence, and
 * that a refresh keeps it.
 */
import { describe, expect, it } from 'vitest'

import {
  FEEDBACK_KINDS,
  FEEDBACK_SENTENCES,
  feedbackKind,
  parseStoredFeedback,
  pickFeedbackSentence,
} from '@/lib/teacher-feedback/feedbackSentences'

import enMessages from '../../src/i18n/en.json'
import heMessages from '../../src/i18n/he.json'

describe('feedbackKind', () => {
  it('invites a student mid-lesson to continue, whatever the score so far', () => {
    expect(feedbackKind({ completed: false, score: 10 })).toBe('continue')
    expect(feedbackKind({ completed: false, score: 95 })).toBe('continue')
    expect(feedbackKind({ completed: false, score: null })).toBe('continue')
  })

  it('sorts a finished lesson by its score: 85 and up, 60 and up, below 60', () => {
    expect(feedbackKind({ completed: true, score: 85 })).toBe('high')
    expect(feedbackKind({ completed: true, score: 84 })).toBe('mid')
    expect(feedbackKind({ completed: true, score: 60 })).toBe('mid')
    expect(feedbackKind({ completed: true, score: 59 })).toBe('low')
  })

  it('stays neutral about a finished lesson with no score', () => {
    expect(feedbackKind({ completed: true, score: null })).toBe('neutral')
  })
})

describe('pickFeedbackSentence', () => {
  it('starts each kind at its first sentence', () => {
    expect(pickFeedbackSentence('high', 'L1:high', null).sentence).toBe(FEEDBACK_SENTENCES.high[0])
  })

  it('keeps the sentence while the attempt is the same (a refresh)', () => {
    const first = pickFeedbackSentence('high', 'L1:high', null)
    expect(pickFeedbackSentence('high', 'L1:high', first)).toBe(first)
  })

  it('moves to the next sentence of the kind on a new attempt, wrapping around', () => {
    let stored = pickFeedbackSentence('mid', 'L1:mid', null)
    const seen = [stored.sentence]
    for (let i = 2; i <= FEEDBACK_SENTENCES.mid.length + 1; i++) {
      stored = pickFeedbackSentence('mid', `L${i}:mid`, stored)
      seen.push(stored.sentence)
    }
    expect(seen).toEqual([...FEEDBACK_SENTENCES.mid, FEEDBACK_SENTENCES.mid[0]])
  })

  it('keeps each kind on its own rotation', () => {
    const high = pickFeedbackSentence('high', 'L1:high', null)
    const low = pickFeedbackSentence('low', 'L2:low', high)
    const highAgain = pickFeedbackSentence('high', 'L3:high', low)
    expect(low.sentence).toBe(FEEDBACK_SENTENCES.low[0])
    expect(highAgain.sentence).toBe(FEEDBACK_SENTENCES.high[1])
  })

  it('never repeats the sentence shown last when the kind has another one', () => {
    // A stored cursor pointing just before the last shown sentence.
    const stored = {
      attempt: 'L1:high',
      sentence: FEEDBACK_SENTENCES.high[1],
      cursors: { high: 0 },
    }
    expect(pickFeedbackSentence('high', 'L2:high', stored).sentence).toBe(
      FEEDBACK_SENTENCES.high[2],
    )
  })
})

describe('parseStoredFeedback', () => {
  it('reads back what pickFeedbackSentence stores', () => {
    const stored = pickFeedbackSentence('low', 'L1:low', null)
    expect(parseStoredFeedback(JSON.parse(JSON.stringify(stored)))).toEqual(stored)
  })

  it('ignores a stored value of the wrong shape', () => {
    expect(parseStoredFeedback(undefined)).toBeNull()
    expect(parseStoredFeedback({ attempt: 3 })).toBeNull()
  })

  it('drops cursors that are not whole numbers', () => {
    expect(
      parseStoredFeedback({ attempt: 'a', sentence: 's', cursors: { high: 'x', low: 1 } }),
    ).toEqual({ attempt: 'a', sentence: 's', cursors: { low: 1 } })
  })
})

describe('sentence copy', () => {
  type Messages = { coursePage: { hub: { feedback: { sentences: Record<string, string> } } } }
  it.each([
    ['he', heMessages],
    ['en', enMessages],
  ])('has %s text for every sentence id', (_, messages) => {
    const sentences = (messages as unknown as Messages).coursePage.hub.feedback.sentences
    for (const kind of FEEDBACK_KINDS) {
      for (const id of FEEDBACK_SENTENCES[kind]) {
        expect(sentences[id], id).toBeTruthy()
      }
    }
  })
})
