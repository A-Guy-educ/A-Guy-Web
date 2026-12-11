/**
 * WhatsApp login codes
 *
 * @fileType service
 * @domain auth
 * @pattern whatsapp-login
 * @ai-summary The WhatsApp channel's one-time code store, keyed by phone number. See login-code-store for the rules.
 */

import { createLoginCodeStore } from '@/server/services/login-codes/login-code-store'

export {
  MAX_CODE_ATTEMPTS,
  type CodeCheckResult,
} from '@/server/services/login-codes/login-code-store'

const store = createLoginCodeStore({ collection: 'whatsapp_login_codes', recipientField: 'phone' })

export const issueLoginCode = (phone: string) => store.issue(phone)
export const checkLoginCode = (phone: string, code: string) => store.check(phone, code)
