import { describe, expect, it } from 'vitest'

import {
  draftFrom,
  invalidDetailFields,
  isEditableField,
} from '@/app/(frontend)/me/_lib/personal-details-form'

const DRAFT = {
  firstName: 'נועה',
  lastName: 'כהן',
  city: 'חיפה',
  studyGroup: 'א',
  phone: '050-123-4567',
}

describe('draftFrom', () => {
  it('takes only the editable fields, with blanks for missing ones', () => {
    expect(
      draftFrom({
        firstName: 'נועה',
        lastName: null,
        className: 'ט׳2',
        school: 'תיכון אלון',
        phone: '0501234567',
        email: 'noa@example.com',
      }),
    ).toEqual({ firstName: 'נועה', lastName: '', city: '', studyGroup: '', phone: '0501234567' })
  })
})

describe('invalidDetailFields', () => {
  it('accepts a full draft and one with only a first name', () => {
    expect(invalidDetailFields(DRAFT)).toEqual([])
    expect(
      invalidDetailFields({ firstName: 'נועה', lastName: '', city: '', studyGroup: '', phone: '' }),
    ).toEqual([])
  })

  it.each([
    [{ ...DRAFT, firstName: ' ' }, ['firstName']],
    [{ ...DRAFT, phone: '03-1234567' }, ['phone']],
    [{ ...DRAFT, firstName: '', phone: '050123' }, ['firstName', 'phone']],
  ])('flags every field to fix, in form order %#', (draft, fields) => {
    expect(invalidDetailFields(draft)).toEqual(fields)
  })
})

describe('isEditableField', () => {
  it('locks the class, school and email', () => {
    expect((['className', 'school', 'email'] as const).filter(isEditableField)).toEqual([])
    expect(isEditableField('studyGroup')).toBe(true)
  })
})
