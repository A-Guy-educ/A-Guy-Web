/**
 * Email login codes
 *
 * @fileType service
 * @domain auth
 * @pattern email-login
 * @ai-summary The email channel's one-time code store, keyed by normalized email address. See login-code-store for the rules.
 */

import { createLoginCodeStore } from '@/server/services/login-codes/login-code-store'

export { CODE_TTL_MINUTES } from '@/server/services/login-codes/login-code-store'

const store = createLoginCodeStore({ collection: 'email_login_codes', recipientField: 'email' })

export const issueLoginCode = (email: string) => store.issue(email)
export const checkLoginCode = (email: string, code: string) => store.check(email, code)
