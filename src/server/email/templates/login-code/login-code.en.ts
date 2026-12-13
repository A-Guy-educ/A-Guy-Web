/**
 * Login Code Email Template — English
 *
 * @fileType email-template
 * @domain email
 * @pattern login-code
 * @ai-summary English email carrying the 6-digit one-time code for email login.
 */

export interface LoginCodeEmailData {
  /** Six digits, generated server-side — never user input, so not escaped. */
  code: string
  validMinutes: number
}

export interface LoginCodeEmail {
  subject: string
  html: string
  text: string
}

export function buildLoginCodeEmailEN({ code, validMinutes }: LoginCodeEmailData): LoginCodeEmail {
  // Code first so it shows in the inbox preview without opening the mail.
  const subject = `${code} is your A-Guy login code`
  const expiry = `This code is valid for ${validMinutes} minutes. If you didn't try to log in, you can ignore this email.`

  const html = `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charSet="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Login code</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellPadding="0" cellSpacing="0" style="background-color: #f5f5f5; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="480" cellPadding="0" cellSpacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
          <tr>
            <td style="padding: 32px 40px; text-align: center;">
              <h1 style="margin: 0 0 12px; color: #111827; font-size: 20px; font-weight: bold;">Your login code</h1>
              <p style="margin: 0 0 24px; color: #6b7280; font-size: 14px;">Enter this code on the login page to sign in.</p>
              <p style="margin: 0 0 24px; color: #2563eb; font-size: 32px; font-weight: bold; letter-spacing: 8px;">${code}</p>
              <p style="margin: 0; color: #6b7280; font-size: 13px;">${expiry}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  const text = ['Your A-Guy login code:', code, '', expiry].join('\n')

  return { subject, html, text }
}
