import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { getWebUser, setLearningMode } = vi.hoisted(() => ({
  getWebUser: vi.fn(),
  setLearningMode: vi.fn(),
}))

vi.mock('@/infra/web-api/mongo-payload', () => ({ getWebUser }))
vi.mock('@/server/services/classroom/learning-mode', () => ({ setLearningMode }))

import { POST } from '@/app/api/learning-mode/route'

function request(body: unknown) {
  return new NextRequest('https://aguy.co.il/api/learning-mode', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-request-id': 'learning-mode-test' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

describe('POST /api/learning-mode', () => {
  beforeEach(() => {
    getWebUser.mockReset().mockResolvedValue({ id: 'user-1', role: 'student' })
    setLearningMode.mockReset()
  })

  it('asks signed-out visitors to sign in', async () => {
    getWebUser.mockResolvedValue(null)

    const response = await POST(request({ mode: 'solo' }))

    expect(response.status).toBe(401)
    expect(setLearningMode).not.toHaveBeenCalled()
  })

  it.each([{}, { mode: 'home' }, 'not json'])('rejects a malformed body %#', async (body) => {
    const response = await POST(request(body))

    expect(response.status).toBe(400)
    expect(setLearningMode).not.toHaveBeenCalled()
  })

  it('refuses a student on no class roster', async () => {
    setLearningMode.mockResolvedValue({ status: 'not_class_student' })

    const response = await POST(request({ mode: 'class' }))

    expect(response.status).toBe(409)
  })

  it("returns the class's course page on a switch to class", async () => {
    setLearningMode.mockResolvedValue({
      status: 'saved',
      mode: 'class',
      classCourseSlug: 'grade-9',
    })

    const response = await POST(request({ mode: 'class' }))

    expect(setLearningMode).toHaveBeenCalledWith('user-1', 'class')
    expect(await response.json()).toEqual({ mode: 'class', courseHref: '/courses/grade-9' })
  })

  it('returns no page on a switch to solo', async () => {
    setLearningMode.mockResolvedValue({ status: 'saved', mode: 'solo', classCourseSlug: null })

    const response = await POST(request({ mode: 'solo' }))

    expect(await response.json()).toEqual({ mode: 'solo', courseHref: null })
  })

  it('answers 500 when saving fails', async () => {
    setLearningMode.mockRejectedValue(new Error('mongo down'))

    const response = await POST(request({ mode: 'solo' }))

    expect(response.status).toBe(500)
  })
})
