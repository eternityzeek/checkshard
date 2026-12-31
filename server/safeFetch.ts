import { lookup } from 'node:dns'
import ipaddr from 'ipaddr.js'
import { Agent, fetch } from 'undici'
import { siteKey, type Hop } from '../shared/types.js'

const MAX_BYTES = 2_000_000
const isPublic = (ip: string) => ipaddr.process(ip).range() === 'unicast'

// DNS is validated at connection time, so a hostname cannot be re-pointed after the check.
const agent = new Agent({
  connect: {
    lookup(hostname, options, callback) {
      lookup(hostname, { all: true }, (err, found) => {
        if (err) return callback(err, '', 4)
        if (!found.length || found.some((a) => !isPublic(a.address))) return callback(new Error('Blocked address'), '', 4)
        if ((options as { all?: boolean }).all) (callback as any)(null, found)
        else callback(null, found[0].address, found[0].family)
      })
    },
  },
})

export function checkUrl(input: string): URL {
  const url = new URL(input)
  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port) throw new Error('Address not allowed')
  if (ipaddr.isValid(host) ? !isPublic(host) : !host.includes('.') || /\.(local|internal|localhost)$/i.test(host)) throw new Error('Address not allowed')
  return url
}

export async function safeFetch(input: string, site?: string) {
  const redirects: Hop[] = []
  let url = checkUrl(input)
  const signal = AbortSignal.timeout(10_000)
  for (let i = 0; i <= 5; i++) {
    const res = await fetch(url, { dispatcher: agent, redirect: 'manual', signal, headers: { 'user-agent': 'CheckShardBot/0.2' } })
    const location = res.headers.get('location')
    if (res.status >= 300 && res.status < 400 && location) {
      await res.body?.cancel()
      redirects.push({ url: url.href, status: res.status })
      url = checkUrl(new URL(location, url).href)
      if (site && siteKey(url.href) !== site) return { url, status: res.status, redirects, headers: res.headers, body: '' }
      continue
    }
    const chunks: Uint8Array[] = []
    let size = 0
    for await (const chunk of res.body ?? []) {
      size += chunk.length
      if (size > MAX_BYTES) throw new Error('Response is larger than 2 MB')
      chunks.push(chunk)
    }
    return { url, status: res.status, redirects, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }
  }
  throw new Error('Too many redirects')
}

export function reply(request: Request, body: unknown, status = 200) {
  return Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
}
export const crossSite = (r: Request) => r.headers.get('sec-fetch-site') === 'cross-site'

// Best effort only: each server instance keeps its own count. Add a Vercel Firewall rule for a real limit.
const hits = new Map<string, { count: number; reset: number }>()
export function limited(request: Request, max = 150) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local'
  const now = Date.now()
  if (hits.size > 5000) hits.clear()
  const entry = hits.get(ip)
  if (!entry || entry.reset < now) { hits.set(ip, { count: 1, reset: now + 60_000 }); return false }
  return ++entry.count > max
}
