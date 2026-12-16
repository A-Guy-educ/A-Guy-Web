/**
 * Login Code Email Template — Hebrew
 *
 * @fileType email-template
 * @domain email
 * @pattern login-code
 * @ai-summary Hebrew email carrying the 6-digit one-time code for email login.
 */

import type { LoginCodeEmail, LoginCodeEmailData } from './login-code.en'

export function buildLoginCodeEmailHE({ code, validMinutes }: LoginCodeEmailData): LoginCodeEmail {
  const subject = `${code} הוא קוד הכניסה שלך ל-A-Guy`
  const expiry = `הקוד תקף ל-${validMinutes} דקות. אם הבקשה לא הגיעה ממך, אפשר להתעלם מהמייל הזה.`

  const html = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charSet="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>קוד כניסה</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellPadding="0" cellSpacing="0" style="background-color: #f5f5f5; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="480" cellPadding="0" cellSpacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
          <tr>
            <td style="padding: 32px 40px; text-align: center;">
              <h1 style="margin: 0 0 12px; color: #111827; font-size: 20px; font-weight: bold;">קוד הכניסה שלך</h1>
              <p style="margin: 0 0 24px; color: #6b7280; font-size: 14px;">יש להזין את הקוד בדף הכניסה כדי להתחבר.</p>
              <p dir="ltr" style="margin: 0 0 24px; color: #2563eb; font-size: 32px; font-weight: bold; letter-spacing: 8px;">${code}</p>
              <p style="margin: 0; color: #6b7280; font-size: 13px;">${expiry}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  const text = ['קוד הכניסה שלך ל-A-Guy:', code, '', expiry].join('\n')

  return { subject, html, text }
}
