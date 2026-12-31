import { useCrawl } from './crawl'
import EmptyPage from './EmptyPage'

export default function Pages() {
  const { results } = useCrawl()
  if (!results.length) return <EmptyPage title="Pages" text="Every crawled page and its status code appears here." />
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Pages ({results.length})</h1>
      <div className="overflow-x-auto rounded-md border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="text-muted"><tr>{['Address', 'Status', 'Redirects', 'Title', 'Words'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody>
            {results.map((p) => (
              <tr key={p.url} className="border-t border-line align-top">
                <td className="max-w-xs p-3 break-all">{p.url}</td>
                <td className="p-3"><span className={`pill ${p.status === 200 ? 'good' : 'bad'}`}>{p.status || p.error}</span></td>
                <td className="p-3">{p.redirects.length}</td>
                <td className="p-3">{p.data ? p.data.title || 'Missing' : 'Not parsed'}</td>
                <td className="p-3">{p.data?.words}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
