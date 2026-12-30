import { useState } from 'react'
import { analyze, type Category, type Issue } from '../engine/rules'
import { useCrawl } from './crawl'
import EmptyPage from './EmptyPage'

const order = ['Critical', 'High', 'Medium', 'Low']

export default function Issues({ title, categories }: { title: string; categories: Category[] }) {
  const { results, facts, status } = useCrawl()
  const [severity, setSeverity] = useState('All')
  if (!results.length || status === 'running' || !facts)
    return <EmptyPage title={title} text={status === 'running' ? 'Findings appear when the crawl finishes.' : 'Run an audit to see findings.'} />
  const groups = new Map<string, Issue[]>()
  for (const i of analyze(results, facts))
    if (categories.includes(i.category) && (severity === 'All' || i.severity === severity)) groups.set(i.rule, [...(groups.get(i.rule) ?? []), i])
  const sorted = [...groups.values()].sort((a, b) => order.indexOf(a[0].severity) - order.indexOf(b[0].severity) || b.length - a.length)
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-sm text-muted">Based on {results.length} crawled addresses. Links beyond the page limit were not checked.</p>
      <label className="block text-sm">Severity{' '}
        <select value={severity} onChange={(e) => setSeverity(e.target.value)} className="rounded-md border border-line bg-surface p-2">
          {['All', ...order].map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      {!sorted.length && <p>No issues match.</p>}
      {sorted.map((list) => (
        <details key={list[0].rule} className="rounded-md border border-line bg-surface p-4">
          <summary className="cursor-pointer">
            <strong>{list[0].name}</strong>
            <span className="ml-2 text-sm text-muted">{list[0].severity}{list[0].informational ? ' · notice' : ''} · {list.length}</span>
          </summary>
          <p className="mt-3 text-sm"><strong>Why it matters:</strong> {list[0].why}</p>
          <p className="text-sm"><strong>Fix:</strong> {list[0].fix}</p>
          <ul className="mt-2 space-y-1 text-sm break-all text-muted">
            {list.map((i, n) => <li key={n}>{i.url}{i.detail && ` (${i.detail})`}</li>)}
          </ul>
        </details>
      ))}
    </div>
  )
}
