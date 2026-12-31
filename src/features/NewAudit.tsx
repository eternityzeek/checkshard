import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import UrlForm, { normalizeUrl } from '../components/UrlForm'
import { useCrawl } from './crawl'
import { getLimit } from '../storage/prefs'

export default function NewAudit() {
  const [params] = useSearchParams()
  const url = normalizeUrl(params.get('url') ?? '')
  const { results, status, message, limit, start, cancel } = useCrawl()
  const [max, setMax] = useState(getLimit)
  const running = status === 'running'
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">New audit</h1>
      <UrlForm key={url} initial={url ?? ''} />
      {url && (
        <div className="flex flex-wrap items-center gap-4">
          <label className="text-sm">Page limit{' '}
            <select value={max} onChange={(e) => setMax(Number(e.target.value))} className="rounded-md border border-line bg-surface p-2">
              {[10, 20, 30, 50].map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          {running
            ? <button onClick={cancel} className="rounded-md border border-line px-4 py-2">Cancel crawl</button>
            : <button onClick={() => start(url, max)} className="rounded-md bg-accent px-4 py-2 font-semibold text-on-accent">Start crawl</button>}
          <span className="text-sm break-all text-muted">{url}</span>
        </div>
      )}
      {status !== 'idle' && (
        <div role="status" className="space-y-2">
          <progress className="w-full" value={status === 'done' ? limit : results.length} max={limit} />
          <p>{results.length} pages checked. Status: {status}.</p>
          {message && <p className="text-violet">{message}</p>}
          {results.length > 0 && <Link to="/pages" className="text-accent underline">View pages</Link>}
        </div>
      )}
    </div>
  )
}
