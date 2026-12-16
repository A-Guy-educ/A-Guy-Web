// @vitest-environment jsdom
import React from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

// MixedMathInput wraps a MathLive / TipTap editor jsdom can't drive; a plain
// input is enough to find the answer box around it.
vi.mock('@/ui/web/shared/MathInput/MixedMathInput', async () => {
  const React = await import('react')
  const MixedMathInput = React.forwardRef<unknown, { placeholder?: string }>(
    function MixedMathInputMock({ placeholder }, _ref) {
      return React.createElement('input', { placeholder, readOnly: true })
    },
  )
  return { MixedMathInput }
})

import { FreeResponseQuestion } from '@/ui/web/exerciserenderer/questions/FreeResponseQuestion'
import type { CheckResult, QuestionFreeResponseBlock } from '@/ui/web/exerciserenderer/types'
import { MathPicker } from '@/ui/web/shared/MathInput/MathPicker'

const block: QuestionFreeResponseBlock = {
  id: 'q1',
  type: 'question_free_response',
  prompt: { type: 'rich_text', format: 'md-math-v1', value: 'What is 2+2?', mediaIds: [] },
  answer: { acceptedAnswers: ['4'] },
}

afterEach(cleanup)

describe('FreeResponseQuestion', () => {
  const answerBox = (checkResult: CheckResult | null) => {
    render(
      <FreeResponseQuestion
        question={block}
        answer={{ type: 'free_response', value: '4' }}
        onChange={() => {}}
        disabled={false}
        checkResult={checkResult}
        t={(key) => key}
      />,
    )
    return screen.getByPlaceholderText('enterAnswer').parentElement!
  }

  it('turns the answer box green on a correct answer', () => {
    expect(answerBox({ isCorrect: true }).className).toContain('border-success')
  })

  it('leaves it plain before a check and on a wrong answer', () => {
    expect(answerBox(null).className).not.toContain('border-success')
    cleanup()
    expect(answerBox({ isCorrect: false }).className).not.toContain('border-success')
  })
})

describe('MathPicker point editor', () => {
  it('lays a point out as (x, y), x on the left, inside the RTL picker', () => {
    render(<MathPicker onInsert={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: /נקודה \/ נקודות/ }))

    const x = screen.getByLabelText('x')
    const y = screen.getByLabelText('y')
    const row = x.closest('label')!.parentElement!
    expect(row.getAttribute('dir')).toBe('ltr')
    expect(row.contains(y)).toBe(true)
    expect(x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
