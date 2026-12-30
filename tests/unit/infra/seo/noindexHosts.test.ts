import { matchHas } from 'next/dist/shared/lib/router/utils/prepare-destination'
import { describe, expect, it } from 'vitest'

import nextConfig from '../../../../next.config.js'

/** Whether `next.config.js` sends the noindex header to this host, by Next's own matcher. */
async function sendsNoindex(host: string): Promise<boolean> {
  const config = nextConfig as { headers: () => Promise<HeaderRule[]> }
  const rules = (await config.headers()).filter((rule) =>
    rule.headers.some(({ key, value }) => key === 'X-Robots-Tag' && value.includes('noindex')),
  )
  const req = { headers: { host } } as unknown as Parameters<typeof matchHas>[0]
  return rules.some((rule) => matchHas(req, {}, rule.has ?? [], rule.missing ?? []) !== false)
}

type Conditions = NonNullable<Parameters<typeof matchHas>[2]>
interface HeaderRule {
  source: string
  has?: Conditions
  missing?: Conditions
  headers: Array<{ key: string; value: string }>
}

describe('noindex on non-production hosts', () => {
  it.each(['www.aguy.co.il', 'aguy.co.il'])('leaves %s indexable', async (host) => {
    expect(await sendsNoindex(host)).toBe(false)
  })

  it.each([
    'www.dev.aguy.co.il',
    'dev.aguy.co.il',
    'api.dev.aguy.co.il',
    'a-guy-qsi9a2fa5-aguy.vercel.app',
    'a-guy-web.vercel.app',
    'www.aguy.co.il.example.com',
    'localhost:3000',
  ])('keeps %s out of search', async (host) => {
    expect(await sendsNoindex(host)).toBe(true)
  })

  it('covers every path, not only pages', async () => {
    const config = nextConfig as { headers: () => Promise<HeaderRule[]> }
    const rule = (await config.headers()).find((r) =>
      r.headers.some(({ key }) => key === 'X-Robots-Tag'),
    )
    expect(rule?.source).toBe('/:path*')
  })
})
