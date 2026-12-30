/**
 * Keeps every host except the public site out of search results: www.dev,
 * api.dev, *.vercel.app and any host added later.
 *
 * A `next.config.js` header rule rather than middleware, because it also covers
 * what middleware never sees: static files, robots.txt and the sitemap. Plain
 * JS because `next.config.js` can't import TypeScript.
 *
 * @fileType config
 * @domain seo
 * @ai-summary next.config header rule sending `X-Robots-Tag: noindex, nofollow` on every host that is not the public site
 */

const INDEXABLE_HOSTS = ['www.aguy.co.il', 'aguy.co.il']

export const noindexHostsHeaderRule = {
  source: '/:path*',
  // Applied only when none of these match the request's host.
  missing: INDEXABLE_HOSTS.map((value) => ({ type: 'host', value })),
  headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
}
