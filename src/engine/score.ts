import type { PageResult } from '../../shared/types'
import type { Category, Issue } from './rules'

export const categoryNames: Record<Category, string> = { technical: 'Technical', onpage: 'On-page', metadata: 'Metadata', structure: 'Structure' }
const overallWeight: Record<Category, number> = { technical: 0.35, onpage: 0.25, metadata: 0.25, structure: 0.15 }
const points = { Critical: 60, High: 30, Medium: 15, Low: 5 }

// Each rule deducts: severity points × share of crawled addresses affected. Notices deduct nothing.
export function score(results: PageResult[], issues: Issue[]) {
  if (!results.some((p) => p.data)) return null
  const rules = new Map<string, { issue: Issue; urls: Set<string> }>()
  for (const issue of issues) {
    if (issue.informational) continue
    const entry = rules.get(issue.rule) ?? { issue, urls: new Set<string>() }
    entry.urls.add(issue.url); rules.set(issue.rule, entry)
  }
  const deductions = [...rules.values()].map(({ issue, urls }) => {
    const share = issue.rule === 'noSitemap' ? 1 : Math.min(1, urls.size / results.length)
    return { name: issue.name, category: issue.category, affected: urls.size, lost: points[issue.severity] * share }
  }).sort((a, b) => b.lost - a.lost)
  const categories = (Object.keys(categoryNames) as Category[]).map((id) => ({
    id, value: Math.max(0, Math.round(100 - deductions.filter((d) => d.category === id).reduce((s, d) => s + d.lost, 0))),
  }))
  const overall = Math.round(categories.reduce((s, c) => s + c.value * overallWeight[c.id], 0))
  return { overall, categories, deductions }
}
