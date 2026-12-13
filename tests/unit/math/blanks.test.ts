import { describe, it, expect } from 'vitest'
import { checkBlanks, matchBlank, plainNumber } from '@/infra/math/blanks/blanks_match'
import {
  blankContexts,
  blankMarkdown,
  countBlanks,
  parseBlankPrompt,
  promptWithLines,
} from '@/infra/math/blanks/blanks_prompt'
import type { FillBlank } from '@/infra/math/blanks/blanks_match'

const slots = (source: string) => blankMarkdown(source, (i) => `[${i}]`)

describe('blanks in a prompt', () => {
  it('numbers every ___ in reading order', () => {
    expect(slots('לדני יש ___ תפוחים ולרון ______.')).toBe('לדני יש [0] תפוחים ולרון [1].')
    expect(countBlanks('No blank here, x_1 and a__b')).toBe(0)
    expect(countBlanks('Escaped \\___ is not a blank')).toBe(0)
  })

  it('splits a formula around its blank', () => {
    expect(slots('Fill in: $5 + ___ = 12$')).toBe('Fill in: $5 +$[0]$= 12$')
    expect(slots('$___ \\times 3 = 12$')).toBe('[0]$\\times 3 = 12$')
    expect(slots('Keep $$x^2$$ and $a$ as they are, ___')).toBe(
      'Keep $$x^2$$ and $a$ as they are, [0]',
    )
    expect(slots('Costs $5 and ___')).toBe('Costs $5 and [0]')
  })

  it('reports blanks a formula cannot be split at', () => {
    expect(parseBlankPrompt('$\\frac{___}{3} = 2$ and $x + ___$').nested).toEqual([0])
  })

  it('shows blanks as numbered lines and with their surroundings', () => {
    expect(promptWithLines('Dani has ___ apples')).toBe('Dani has \\_\\_\\_\\_(1) apples')
    expect(blankContexts('Dani has ___ apples and Ron has ___ pears')).toEqual([
      'Dani has ___ apples and Ron has …',
      '… apples and Ron has ___ pears',
    ])
  })
})

describe('checking a blank', () => {
  const typed = (...acceptedAnswers: string[]): FillBlank => ({ acceptedAnswers })

  it('matches text ignoring case and spacing', () => {
    expect(matchBlank(' Apples ', typed('apples'))).toBe(true)
    expect(matchBlank('תפוחים  ירוקים', typed('תפוחים ירוקים'))).toBe(true)
    expect(matchBlank('pears', typed('apples', 'pears'))).toBe(true)
    expect(matchBlank('', typed('apples'))).toBe(false)
  })

  it('matches numbers by value, and only plain numbers', () => {
    expect(plainNumber('1,000')).toEqual({ n: 1000, d: 1 })
    expect(plainNumber('-0.5')).toEqual({ n: -1, d: 2 })
    expect(matchBlank('0.5', typed('1/2'))).toBe(true)
    expect(matchBlank('\\frac{1}{2}', typed('0.5'))).toBe(true)
    expect(matchBlank('−3', typed('-3'))).toBe(true)
    expect(matchBlank('20%', typed('20'))).toBe(true)
    expect(matchBlank('3+4', typed('7'))).toBe(false)
    expect(matchBlank('3x', typed('3'))).toBe(false)
  })

  it('matches expressions term by term in any order', () => {
    expect(matchBlank('3 + 2x', typed('2x+3'))).toBe(true)
    expect(matchBlank('2(x+1)', typed('2x+2'))).toBe(false)
  })

  it('takes a choice blank only at its right choice', () => {
    const choice: FillBlank = { acceptedAnswers: ['big'], choices: ['big', 'small'] }
    expect(matchBlank('big', choice)).toBe(true)
    expect(matchBlank('small', choice)).toBe(false)
    expect(checkBlanks([typed('4'), choice], ['4'])).toEqual([true, false])
  })
})
