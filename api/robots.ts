import { load } from 'cheerio'
import { crossSite, limited, reply, safeFetch } from '../server/safeFetch.js'
import { siteKey } from '../shared/types.js'

export async function GET(request: Request) {
  if (crossSite(request)) return reply(request, { error: 'Forbidden' }, 403)
  if (limited(request)) return reply(request, { error: 'Too many requests. Wait a minute and try again.' }, 429)
  try {
    const origin = new URL(new URL(request.url).searchParams.get('url') ?? '').origin
    const res = await safeFetch(`${origin}/robots.txt`)
    const robots = res.status === 200 ? res.body.slice(0, 100_000) : ''
    const site = siteKey(origin)
    const queue = [...robots.matchAll(/^sitemap:\s*(\S+)/gim)].map((m) => m[1])
    if (!queue.length) queue.push(`${origin}/sitemap.xml`)
    const found = new Set<string>()
    for (let i = 0; i < queue.length && i < 3; i++) {
      try {
        if (siteKey(queue[i]) !== site) continue
        const map = await safeFetch(queue[i], site)
        if (map.status !== 200) continue
        const $ = load(map.body, { xml: true })
        $('sitemap > loc').each((_, e) => { queue.push($(e).text().trim()) })
        $('url > loc').each((_, e) => { if (found.size < 200) found.add($(e).text().trim()) })
      } catch { /* a bad sitemap should not stop the audit */ }
    }
    return reply(request, { origin, robots, robotsStatus: res.status, sitemapUrls: [...found] })
  } catch {
    return reply(request, { error: 'Could not reach that website' }, 502)
  }
}
