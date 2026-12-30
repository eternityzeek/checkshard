import { Info } from 'lucide-react'
import { Link } from 'react-router'
import UrlForm from '../components/UrlForm'
import { useCrawl } from './crawl'
import { analyze } from '../engine/rules'
import { score } from '../engine/score'

const stats = [
  { label: 'Audits saved', value: '0', tip: 'Audits stored in this browser.' },
  { label: 'Average health score', value: 'None yet', tip: 'A rule-based score out of 100. It is not a Google ranking measure.' },
  { label: 'Open critical issues', value: 'None yet', tip: 'Problems that can stop pages from being found or indexed.' },
]

export default function Dashboard() {
  const { results, facts, status } = useCrawl()
  const issues = facts && status !== 'running' ? analyze(results, facts) : []
  const audit = issues.length || status === 'done' ? score(results, issues) : null
  const live = audit ? [null, audit.overall, issues.filter((x) => x.severity === 'Critical').length] : []
  return (
    <div className="space-y-10">
      <section className="shard border border-line bg-surface p-6 sm:p-10">
        <h1 className="text-2xl font-bold sm:text-4xl">Find what’s holding your site back</h1>
        <p className="mt-3 mb-6 max-w-xl text-muted">Audit technical setup, on-page SEO and internal links, then fix issues in order of importance.</p>
        <UrlForm />
      </section>

      <dl className="grid gap-6 border-y border-line py-6 sm:grid-cols-3">
        {stats.map((s, i) => (
          <div key={s.label}>
            <dt className="flex items-center gap-2 text-sm text-muted">
              {s.label}
              <span className="group relative">
                <button type="button" aria-describedby={`tip-${i}`} aria-label={`About ${s.label}`} className="flex rounded"><Info size={14} /></button>
                <span id={`tip-${i}`} role="tooltip" className="invisible absolute top-6 right-0 z-10 w-52 rounded-md border border-line bg-surface p-2 text-xs text-text group-focus-within:visible group-hover:visible sm:right-auto sm:left-0">{s.tip}</span>
              </span>
            </dt>
            <dd className="mt-1 font-display text-2xl">{live[i] ?? s.value}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h2 className="text-lg font-semibold">Recent audits</h2>
        <p className="mt-2 text-muted">{results.length ? 'The scores above are from your current audit. It is lost on refresh until saving is added.' : 'No audits yet.'}</p>
        <Link to="/new" className="mt-3 inline-block text-accent underline">Start a new audit</Link>
      </section>
    </div>
  )
}
