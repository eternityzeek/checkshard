import { crossSite, limited, reply, safeFetch } from '../server/safeFetch.js'
import { parse } from '../server/parse.js'
import { siteKey } from '../shared/types.js'

export async function GET(request: Request) {
  if (crossSite(request)) return reply(request, { error: 'Forbidden' }, 403)
  if (limited(request)) return reply(request, { error: 'Too many requests. Wait a minute and try again.' }, 429)
  const params = new URL(request.url).searchParams
  const url = params.get('url') ?? ''
  const site = params.get('site') || undefined
  try {
    const res = await safeFetch(url, site)
    const finalUrl = res.url.href
    const html = res.status === 200 && res.headers.get('content-type')?.includes('text/html') && (!site || siteKey(finalUrl) === site)
    return reply(request, {
      url, finalUrl, status: res.status, redirects: res.redirects,
      data: html ? parse(res.body, finalUrl, res.headers.get('x-robots-tag') ?? '') : undefined,
    })
  } catch {
    return reply(request, { url, finalUrl: url, status: 0, redirects: [], error: 'Could not fetch: blocked, too large, timed out or unreachable' })
  }
}
