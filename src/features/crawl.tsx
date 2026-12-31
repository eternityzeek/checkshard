import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import robotsParser from 'robots-parser'
import { siteKey, type PageResult, type RobotsResult } from '../../shared/types'
import type { SiteFacts } from '../engine/rules'
import { analyze } from '../engine/rules'
import { score } from '../engine/score'
import { saveAudit, type AuditRecord } from '../storage/history'

async function get<T>(path: string, params: Record<string, string>, signal: AbortSignal): Promise<T> {
  const res = await fetch(`${path}?${new URLSearchParams(params)}`, { signal })
  const body = await res.json()
  if (!res.ok) throw new Error(body.error)
  return body
}

function useCrawler() {
  const [results, setResults] = useState<PageResult[]>([])
  const [status, setStatus] = useState<'idle' | 'running' | 'done' | 'cancelled' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [limit, setLimit] = useState(20)
  const [facts, setFacts] = useState<SiteFacts | null>(null)
  const controller = useRef<AbortController | null>(null)
  const [date, setDate] = useState(new Date())
  const fresh = useRef(false)

  useEffect(() => {
    if (!fresh.current || !facts || !results.length || (status !== 'done' && status !== 'cancelled')) return
    fresh.current = false
    const issues = analyze(results, facts)
    saveAudit({
      id: crypto.randomUUID(), date: date.toISOString(), url: results[0].finalUrl, partial: status === 'cancelled',
      score: score(results, issues)?.overall ?? null,
      counts: ['Critical', 'High', 'Medium', 'Low'].map((s) => issues.filter((i) => i.severity === s).length),
      results, facts,
    }).catch(() => setMessage('This audit could not be saved in your browser.'))
  }, [status, results, facts, date])

  function load(audit: AuditRecord) {
    controller.current?.abort()
    controller.current = null
    fresh.current = false
    setResults(audit.results); setFacts(audit.facts); setDate(new Date(audit.date)); setMessage('')
    setLimit(audit.results.length); setStatus(audit.partial ? 'cancelled' : 'done')
  }

  async function start(startUrl: string, max: number) {
    controller.current?.abort()
    const ctl = (controller.current = new AbortController())
    const { signal } = ctl
    fresh.current = true; setDate(new Date()); setFacts(null); setResults([]); setMessage(''); setStatus('running'); setLimit(max)
    try {
      // Resolve the start page first, so redirects to www or another domain set the site.
      const first = await get<PageResult>('/api/page', { url: startUrl }, signal)
      if (first.error) throw new Error(first.error)
      const info = await get<RobotsResult>('/api/robots', { url: first.finalUrl }, signal)
      if (info.robotsStatus >= 500) throw new Error('robots.txt returned a server error, so the crawl was not started.')
      setFacts({ robotsStatus: info.robotsStatus, sitemapCount: info.sitemapUrls.length })
      const rules = robotsParser(`${info.origin}/robots.txt`, info.robots)
      const allowed = (u: string) => rules.isAllowed(u, 'CheckShardBot') !== false
      if (!allowed(first.finalUrl)) throw new Error('robots.txt does not allow crawling this address.')
      const delay = (rules.getCrawlDelay('CheckShardBot') ?? 0) * 1000
      if (delay) setMessage(`Following the site’s crawl delay of ${delay / 1000} s per page.`)
      const site = siteKey(first.finalUrl)
      const seen = new Set([startUrl, first.finalUrl])
      const queue: string[] = []
      const extra = [...info.sitemapUrls]
      let count = 1
      const add = (u: string) => {
        if (seen.has(u) || /\.(jpe?g|png|gif|svg|webp|pdf|zip|mp4|css|js|xml|ico)(\?|$)/i.test(u)) return
        if (siteKey(u) !== site || !allowed(u)) return
        seen.add(u); queue.push(u)
      }
      first.data?.links.forEach(add)
      setResults([first])

      const active = new Set<Promise<void>>()
      while (!signal.aborted && count < max) {
        if (!queue.length && !active.size) {
          while (extra.length && !queue.length) { try { add(extra.shift()!) } catch { /* bad sitemap URL */ } }
          if (!queue.length) break
        }
        if (queue.length && active.size < (delay ? 1 : 3)) {
          const url = queue.shift()!
          count++
          if (delay) await new Promise((r) => setTimeout(r, delay))
          if (signal.aborted) break
          const task: Promise<void> = get<PageResult>('/api/page', { url, site }, signal)
            .catch((): PageResult => ({ url, finalUrl: url, status: 0, redirects: [], error: 'Request failed' }))
            .then((page) => {
              if (signal.aborted) return
              page.data?.links.forEach(add)
              setResults((all) => [...all, page])
            })
            .finally(() => active.delete(task))
          active.add(task)
        } else await Promise.race(active)
      }
      await Promise.all(active)
      if (controller.current === ctl) setStatus(signal.aborted ? 'cancelled' : 'done')
    } catch (e) {
      if (controller.current !== ctl) return
      if (signal.aborted) return setStatus('cancelled')
      setMessage(e instanceof Error ? e.message : 'The audit failed.'); setStatus('error')
    }
  }
  return { load, date, results, facts, status, message, limit, start, cancel: () => controller.current?.abort() }
}

const Context = createContext<ReturnType<typeof useCrawler> | null>(null)
export const CrawlProvider = ({ children }: { children: ReactNode }) => <Context.Provider value={useCrawler()}>{children}</Context.Provider>
export const useCrawl = () => useContext(Context)!
