import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { getWebUser, savePersonalDetails } = vi.hoisted(() => ({
  getWebUser: vi.fn(),
  savePersonalDetails: vi.fn(),
}))

vi.mock('@/infra/web-api/mongo-payload', () => ({ getWebUser }))
vi.mock('@/server/services/personal-details', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/server/services/personal-details')>()),
  savePersonalDetails,
}))

import { PATCH } from '@/app/api/users/me/details/route'

const DETAILS = {
  firstName: 'נועה',
  lastName: 'כהן',
  city: 'חיפה',
  studyGroup: 'א',
  phone: '0501234567',
}

function request(body: unknown) {
  return new NextRequest('https://aguy.co.il/api/users/me/details', {
    method: 'PATCH',
    headers: { 'content-type': 'application/json', 'x-request-id': 'personal-details-test' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

describe('PATCH /api/users/me/details', () => {
  beforeEach(() => {
    getWebUser.mockReset()
    savePersonalDetails.mockReset()
  })

  it('asks signed-out visitors to sign in', async () => {
    getWebUser.mockResolvedValue(null)

    const response = await PATCH(request(DETAILS))

    expect(response.status).toBe(401)
    expect(savePersonalDetails).not.toHaveBeenCalled()
  })

  it.each(['not json', {}, { ...DETAILS, firstName: '' }, { ...DETAILS, phone: '123' }])(
    'rejects a malformed body %#',
    async (body) => {
      getWebUser.mockResolvedValue({ id: 'user-1', role: 'student' })

      const response = await PATCH(request(body))

      expect(response.status).toBe(400)
      expect(savePersonalDetails).not.toHaveBeenCalled()
    },
  )

  it("saves the details on the signed-in user's own record", async () => {
    getWebUser.mockResolvedValue({ id: 'user-1', role: 'student' })

    const response = await PATCH(request({ ...DETAILS, phone: '050-123-4567', email: 'x@y.com' }))

    expect(response.status).toBe(200)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(savePersonalDetails).toHaveBeenCalledWith('user-1', DETAILS)
  })

  it('returns 500 when saving throws', async () => {
    getWebUser.mockResolvedValue({ id: 'user-1', role: 'student' })
    savePersonalDetails.mockRejectedValue(new Error('db down'))

    const response = await PATCH(request(DETAILS))

    expect(response.status).toBe(500)
  })
})
