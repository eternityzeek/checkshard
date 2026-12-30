import { useSearchParams } from 'react-router'
import UrlForm, { normalizeUrl } from '../components/UrlForm'

export default function NewAudit() {
  const [params] = useSearchParams()
  const url = normalizeUrl(params.get('url') ?? '')
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">New audit</h1>
      <UrlForm key={url} initial={url ?? ''} />
      {url && (
        <p role="status" className="rounded-md border border-line bg-surface p-4 break-all">
          {url} is a valid address format. Crawling isn’t built yet, so no audit has run.
        </p>
      )}
    </div>
  )
}
