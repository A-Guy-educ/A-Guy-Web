/**
 * The /me details and what the student may change. Client-side checks mirror
 * the server schema (src/server/services/personal-details.ts), which has the
 * final say.
 *
 * @fileType utility
 * @domain account
 */

/**
 * `studyGroup` is the הקבצה. The class will set it; nothing stores it yet, so it
 * always shows as missing.
 */
export interface PersonalDetails {
  firstName?: string | null
  lastName?: string | null
  className?: string | null
  school?: string | null
  city?: string | null
  studyGroup?: string | null
  phone?: string | null
  email?: string | null
}

export type DetailField = keyof PersonalDetails

/** Display order, the same in view and edit mode. */
export const DETAIL_FIELDS: readonly DetailField[] = [
  'firstName',
  'lastName',
  'className',
  'school',
  'city',
  'studyGroup',
  'phone',
  'email',
]

/** Class, school and study group come from the class; the email is the login. */
export const EDITABLE_FIELDS = ['firstName', 'lastName', 'city', 'phone'] as const

export type EditableField = (typeof EDITABLE_FIELDS)[number]

export type DetailsDraft = Record<EditableField, string>

export const isEditableField = (field: DetailField): field is EditableField =>
  (EDITABLE_FIELDS as readonly string[]).includes(field)

export function draftFrom(details: PersonalDetails): DetailsDraft {
  return Object.fromEntries(
    EDITABLE_FIELDS.map((field) => [field, details[field] ?? '']),
  ) as DetailsDraft
}

const isValidMobileOrBlank = (raw: string) => {
  const digits = raw.replace(/\D/g, '')
  return digits === '' || /^05\d{8}$/.test(digits)
}

/** The fields that still need fixing, in form order. */
export function invalidDetailFields(draft: DetailsDraft): EditableField[] {
  return EDITABLE_FIELDS.filter((field) => {
    if (field === 'firstName') return draft.firstName.trim() === ''
    if (field === 'phone') return !isValidMobileOrBlank(draft.phone)
    return false
  })
}

export async function savePersonalDetails(draft: DetailsDraft): Promise<void> {
  const response = await fetch('/api/users/me/details', {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(draft),
  })
  if (!response.ok) throw new Error(`Saving personal details failed (${response.status})`)
}
