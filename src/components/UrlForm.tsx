import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'

// Format check only. Network safety checks belong on the server (Phase 2).
export function normalizeUrl(input: string): string | null {
  const value = input.trim()
  if (!value) return null
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `https://${value}`)
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.') ? url.href : null
  } catch { return null }
}

export default function UrlForm({ initial = '' }: { initial?: string }) {
  const [value, setValue] = useState(initial)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  function submit(e: FormEvent) {
    e.preventDefault()
    const url = normalizeUrl(value)
    if (!url) return setError('Enter a public web address, such as example.com.')
    setError('')
    navigate(`/new?url=${encodeURIComponent(url)}`)
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="url" className="mb-2 block text-sm text-muted">Website address</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input id="url" value={value} onChange={(e) => setValue(e.target.value)} placeholder="example.com" inputMode="url"
          aria-invalid={!!error} aria-describedby={error ? 'url-error' : undefined}
          className="min-w-0 flex-1 rounded-md border border-line bg-bg px-4 py-3" />
        <button className="rounded-md bg-accent px-6 py-3 font-semibold text-on-accent hover:opacity-90">Check address</button>
      </div>
      {error && <p id="url-error" role="alert" className="mt-2 text-sm text-violet">{error}</p>}
    </form>
  )
}
