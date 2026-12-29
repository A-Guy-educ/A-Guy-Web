/**
 * The details a user changes on /me: first and last name, city, study group
 * and mobile. Class and school come from the class roster and the email is the
 * login, so none of those are editable here.
 *
 * Like the /join profile (classroom/student-join-profile.ts), the fields are
 * declared on the Admin-owned Users collection and Web writes them directly.
 *
 * @fileType service
 * @domain account
 * @pattern service
 * @ai-summary Validates and saves the personal details a user edits on /me, keeping `name` in step with the first and last name
 */

import type { Document } from 'mongodb'
import { z } from 'zod'

import { getContentDb, objectIdFromString } from '@/infra/db/content-db'

const USERS_COLLECTION = 'users'

/** Israeli mobile, digits only: 05XXXXXXXX. Same rule as /join. */
const MOBILE = /^05\d{8}$/

const MAX_LENGTH = 50

/** A blank field clears the stored value. */
const optionalText = z
  .string()
  .trim()
  .max(MAX_LENGTH)
  .transform((value) => value || null)

export const personalDetailsSchema = z.object({
  firstName: z.string().trim().min(1).max(MAX_LENGTH),
  lastName: optionalText,
  city: optionalText,
  studyGroup: optionalText,
  phone: z
    .string()
    .transform((raw) => raw.replace(/\D/g, ''))
    .pipe(z.union([z.literal(''), z.string().regex(MOBILE)]))
    .transform((digits) => digits || null),
})

export type PersonalDetails = z.infer<typeof personalDetailsSchema>

export async function savePersonalDetails(userId: string, details: PersonalDetails): Promise<void> {
  const db = await getContentDb()
  await db.collection(USERS_COLLECTION).updateOne({ _id: objectIdFromString(userId) } as Document, {
    $set: {
      ...details,
      // `name` is what teachers and the dashboards show.
      name: [details.firstName, details.lastName].filter(Boolean).join(' '),
      updatedAt: new Date(),
    },
  })
}
