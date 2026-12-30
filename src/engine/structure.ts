import type { PageResult } from '../../shared/types'

export function linkGraph(results: PageResult[]) {
  const index = new Map<string, number>()
  const urls: string[] = []
  for (const p of results) {
    if (!p.data) continue
    let i = index.get(p.finalUrl)
    if (i === undefined) index.set(p.finalUrl, (i = urls.push(p.finalUrl) - 1))
    index.set(p.url, i)
  }
  const seen = new Set<string>()
  const edges: [number, number][] = []
  const incoming = urls.map(() => 0)
  for (const p of results) {
    const from = index.get(p.finalUrl)
    if (from === undefined) continue
    for (const link of p.data?.links ?? []) {
      const to = index.get(link)
      if (to === undefined || to === from || seen.has(`${from}>${to}`)) continue
      seen.add(`${from}>${to}`); edges.push([from, to]); incoming[to]++
    }
  }
  return { urls, edges, incoming }
}
