import { ObjectId } from 'mongodb'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { updateOne } = vi.hoisted(() => ({ updateOne: vi.fn() }))

vi.mock('@/infra/db/content-db', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/infra/db/content-db')>()),
  getContentDb: async () => ({ collection: () => ({ updateOne }) }),
}))

import { personalDetailsSchema, savePersonalDetails } from '@/server/services/personal-details'

const DETAILS = {
  firstName: 'נועה',
  lastName: 'כהן',
  city: 'חיפה',
  studyGroup: 'א',
  phone: '0501234567',
}

describe('personalDetailsSchema', () => {
  it('trims text and strips phone formatting', () => {
    const parsed = personalDetailsSchema.parse({
      firstName: ' נועה ',
      lastName: 'כהן ',
      city: ' חיפה',
      studyGroup: 'א ',
      phone: '050-123 4567',
    })

    expect(parsed).toEqual(DETAILS)
  })

  it('turns blank optional fields into null so they clear', () => {
    const parsed = personalDetailsSchema.parse({
      firstName: 'נועה',
      lastName: ' ',
      city: '',
      studyGroup: '',
      phone: '',
    })

    expect(parsed).toEqual({
      firstName: 'נועה',
      lastName: null,
      city: null,
      studyGroup: null,
      phone: null,
    })
  })

  it('drops the class, school and email instead of saving them', () => {
    const parsed = personalDetailsSchema.parse({
      ...DETAILS,
      className: 'ט׳2',
      school: 'תיכון אלון',
      email: 'someone@else.com',
    })

    expect(parsed).toEqual(DETAILS)
  })

  it.each([
    { ...DETAILS, firstName: '  ' },
    { ...DETAILS, lastName: 'x'.repeat(51) },
    { ...DETAILS, city: 'x'.repeat(51) },
    { ...DETAILS, phone: '0312345678' },
    { ...DETAILS, phone: '05012345' },
    { ...DETAILS, city: undefined },
    null,
  ])('rejects malformed details %#', (input) => {
    expect(personalDetailsSchema.safeParse(input).success).toBe(false)
  })
})

describe('savePersonalDetails', () => {
  beforeEach(() => updateOne.mockReset())

  it('saves the details on the user and keeps `name` in step', async () => {
    const id = new ObjectId()

    await savePersonalDetails(id.toString(), DETAILS)

    const [filter, update] = updateOne.mock.calls[0]
    expect(filter._id.equals(id)).toBe(true)
    expect(update.$set).toMatchObject({ ...DETAILS, name: 'נועה כהן' })
    expect(update.$set.updatedAt).toBeInstanceOf(Date)
  })

  it('names the user by first name alone when there is no last name', async () => {
    await savePersonalDetails(new ObjectId().toString(), {
      ...DETAILS,
      lastName: null,
    })

    expect(updateOne.mock.calls[0][1].$set).toMatchObject({ lastName: null, name: 'נועה' })
  })
})
