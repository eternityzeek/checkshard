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
  const all = analyze(results, facts).filter((i) => categories.includes(i.category))
  const groups = new Map<string, Issue[]>()
  for (const i of all) if (severity === 'All' || i.severity === severity) groups.set(i.rule, [...(groups.get(i.rule) ?? []), i])
  const sorted = [...groups.values()].sort((a, b) => order.indexOf(a[0].severity) - order.indexOf(b[0].severity) || b.length - a.length)
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{title}</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5" role="group" aria-label="Filter by severity">
        {['All', ...order].map((s) => (
          <button key={s} onClick={() => setSeverity(s)} aria-pressed={severity === s} className={`sev ${s} p-3 text-left ${severity === s ? 'ring-2 ring-accent' : ''}`}>
            <span className="block text-3xl font-extrabold" style={{ color: 'var(--tone)' }}>{s === 'All' ? all.length : all.filter((i) => i.severity === s).length}</span>
            <span className="text-sm">{s}</span>
          </button>
        ))}
      </div>
      <p className="text-sm text-muted">Based on {results.length} crawled addresses. Links beyond the page limit were not checked.</p>
      {!sorted.length && <p className="card">Nothing here. This filter found no issues.</p>}
      {sorted.map((list) => (
        <details key={list[0].rule} className={`sev ${list[0].severity} p-4`}>
          <summary className="cursor-pointer">
            <span className={`pill ${list[0].severity} mr-3 text-xs`}>{list[0].severity}</span>
            <strong className="text-lg">{list[0].name}</strong>
            <span className="ml-3 text-sm text-muted">{list.length} {list.length === 1 ? 'finding' : 'findings'}{list[0].informational && ' · notice'}</span>
          </summary>
          <p className="mt-4 text-sm"><strong style={{ color: 'var(--tone)' }}>Why it matters:</strong> {list[0].why}</p>
          <p className="mt-1 text-sm"><strong style={{ color: 'var(--tone)' }}>Fix:</strong> {list[0].fix}</p>
          <ul className="mt-3 space-y-1 border-t border-line pt-3 text-sm break-all text-muted">
            {list.map((i, n) => <li key={n}>{i.url}{i.detail && ` (${i.detail})`}</li>)}
          </ul>
        </details>
      ))}
    </div>
  )
}
