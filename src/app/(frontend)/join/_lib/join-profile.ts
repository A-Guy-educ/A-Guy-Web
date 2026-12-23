/**
 * The name and phone a student types on /join. Client-side checks mirror the
 * server schema (student-join-profile.ts), which has the final say.
 *
 * @fileType utility
 * @domain classroom
 */

export interface JoinProfile {
  firstName: string
  lastName: string
  phone: string
}

export type ProfileField = keyof JoinProfile

export const EMPTY_PROFILE: JoinProfile = { firstName: '', lastName: '', phone: '' }

const PROFILE_FIELDS: readonly ProfileField[] = ['firstName', 'lastName', 'phone']

const isValidMobile = (raw: string) => /^05\d{8}$/.test(raw.replace(/\D/g, ''))

const isFieldValid = (field: ProfileField, value: string) =>
  field === 'phone' ? isValidMobile(value) : value.trim().length > 0

/** The fields that still need fixing, in form order. */
export function invalidProfileFields(profile: JoinProfile): ProfileField[] {
  return PROFILE_FIELDS.filter((field) => !isFieldValid(field, profile[field]))
}

export function isJoinProfile(value: unknown): value is JoinProfile {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return PROFILE_FIELDS.every((field) => typeof record[field] === 'string')
}
