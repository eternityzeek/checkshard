import { useState } from 'react'
import { useOutletContext } from 'react-router'
import type { Theme } from '../app/theme'
import { clearAudits } from '../storage/history'
import { getLimit, setLimit } from '../storage/prefs'

export default function Settings() {
  const { theme, toggle } = useOutletContext<{ theme: Theme; toggle: () => void }>()
  const [limit, setValue] = useState(getLimit)
  const [confirming, setConfirming] = useState(false)
  const [message, setMessage] = useState('')
  const button = 'rounded-md border border-line px-4 py-2 text-sm'
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Settings</h1>
      <fieldset className="flex gap-6">
        <legend className="mb-2 text-sm text-muted">Theme</legend>
        {(['dark', 'light'] as const).map((t) => (
          <label key={t} className="flex items-center gap-2 capitalize"><input type="radio" name="theme" checked={theme === t} onChange={toggle} />{t}</label>
        ))}
      </fieldset>
      <label className="block">Default page limit{' '}
        <select value={limit} onChange={(e) => { const n = Number(e.target.value); setValue(n); setLimit(n) }} className="rounded-md border border-line bg-surface p-2">
          {[10, 20, 30, 50].map((n) => <option key={n}>{n}</option>)}
        </select>
      </label>
      <div className="flex flex-wrap items-center gap-3">
        {confirming ? (
          <>
            <span>Delete every saved audit? This cannot be undone.</span>
            <button className={button} onClick={() => { setConfirming(false); clearAudits().then(() => setMessage('History deleted.')).catch(() => setMessage('History could not be deleted.')) }}>Delete all</button>
            <button className={button} onClick={() => setConfirming(false)}>Keep</button>
          </>
        ) : <button className={button} onClick={() => setConfirming(true)}>Clear audit history</button>}
        <span role="status" className="text-sm text-muted">{message}</span>
      </div>
    </div>
  )
}
