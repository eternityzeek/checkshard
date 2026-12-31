import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Info } from 'lucide-react'
import UrlForm from '../components/UrlForm'
import { listAudits, removeAudit, type AuditRecord } from '../storage/history'
import { useCrawl } from './crawl'

export default function Dashboard() {
  const [audits, setAudits] = useState<AuditRecord[] | null>(null)
  const [error, setError] = useState('')
  const { load } = useCrawl()
  const navigate = useNavigate()
  const refresh = () => listAudits().then(setAudits).catch(() => { setAudits([]); setError('Saved audits could not be read in this browser.') })
  useEffect(() => { refresh() }, [])

  const scored = (audits ?? []).flatMap((a) => (a.score === null ? [] : [a.score]))
  const stats = [
    { label: 'Audits saved', value: audits?.length ?? '…', tip: 'Audits stored in this browser only.' },
    { label: 'Average health score', value: scored.length ? Math.round(scored.reduce((s, n) => s + n, 0) / scored.length) : 'None yet', tip: 'Rule-based score out of 100, not a Google ranking measure.' },
    { label: 'Critical issues, latest audit', value: audits?.[0]?.counts[0] ?? 'None yet', tip: 'Problems that can stop pages being used or indexed.' },
  ]

  return (
    <div className="space-y-10">
      <section className="shard border border-line bg-surface p-6 sm:p-10">
        <h1 className="text-2xl font-bold sm:text-4xl">Find what’s holding your site back</h1>
        <p className="mt-3 mb-6 max-w-xl text-muted">Audit technical setup, on-page SEO and internal links, then fix issues in order of importance.</p>
        <UrlForm />
      </section>
      <dl className="grid gap-6 border-y border-line py-6 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label}>
            <dt className="flex items-center gap-2 text-sm text-muted">{s.label}<span tabIndex={0} title={s.tip} aria-label={s.tip}><Info size={14} /></span></dt>
            <dd className="mt-1 font-display text-2xl">{s.value}</dd>
          </div>
        ))}
      </dl>
      <section>
        <h2 className="text-lg font-semibold">Recent audits</h2>
        {error && <p role="alert" className="mt-2 text-violet">{error}</p>}
        {audits?.length === 0 && <p className="mt-2 text-muted">No audits yet. Enter an address to run one.</p>}
        <ul className="mt-3 space-y-3">
          {audits?.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-surface p-4">
              <div className="min-w-0">
                <p className="break-all">{a.url}</p>
                <p className="text-sm text-muted">{new Date(a.date).toLocaleString('en-GB')} · Score {a.score ?? 'none'} · Critical {a.counts[0]}, High {a.counts[1]}, Medium {a.counts[2]}, Low {a.counts[3]}{a.partial && ' · partial'}</p>
              </div>
              <div className="flex gap-3 text-sm">
                <button className="text-accent underline" onClick={() => { load(a); navigate('/overview') }}>Open</button>
                <button className="text-muted underline" onClick={() => removeAudit(a.id).then(refresh).catch(() => setError('Could not delete that audit.'))}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
