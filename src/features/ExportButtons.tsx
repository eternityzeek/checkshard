import { useState } from 'react'
import { downloadCsv } from '../export/csv'
import { useCrawl } from './crawl'

export default function ExportButtons() {
  const { results, facts, status, date } = useCrawl()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function pdf() {
    setBusy(true); setError('')
    try { (await import('../export/pdf')).downloadPdf(results, facts!, date, status === 'cancelled') }
    catch { setError('The PDF could not be created.') }
    setBusy(false)
  }
  const style = 'rounded-md border border-line px-4 py-2 text-sm'
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button className={style} onClick={pdf} disabled={busy}>{busy ? 'Preparing PDF…' : 'Download PDF'}</button>
      <button className={style} onClick={() => downloadCsv(results)}>Export CSV</button>
      {error && <span role="alert" className="text-sm text-violet">{error}</span>}
    </div>
  )
}
