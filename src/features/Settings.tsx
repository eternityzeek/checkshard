import { useState } from 'react'
import { useOutletContext } from 'react-router'
import { Gauge, Moon, Palette, Sun, Trash2 } from 'lucide-react'
import type { Theme } from '../app/theme'
import { clearAudits } from '../storage/history'
import { getLimit, setLimit } from '../storage/prefs'

const looks = { dark: { bg: '#121212', brand: '#1ed760', icon: Moon }, light: { bg: '#fafaf5', brand: '#fb9d50', icon: Sun } }

export default function Settings() {
  const { theme, toggle } = useOutletContext<{ theme: Theme; toggle: () => void }>()
  const [limit, setValue] = useState(getLimit)
  const [confirming, setConfirming] = useState(false)
  const [message, setMessage] = useState('')
  const button = 'rounded-md border border-line px-4 py-2 text-sm'
  const heading = 'mb-4 flex items-center gap-2 text-lg font-bold'
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Settings</h1>
      <section className="card">
        <h2 className={heading}><Palette className="text-accent" />Theme</h2>
        <div className="grid grid-cols-2 gap-4">
          {(['dark', 'light'] as const).map((t) => {
            const { bg, brand, icon: Icon } = looks[t]
            return (
              <label key={t} className={`cursor-pointer rounded-2xl border-2 p-3 ${theme === t ? 'border-accent' : 'border-line'}`}>
                <span className="mb-3 block h-24 rounded-xl p-3" style={{ background: bg }} aria-hidden="true">
                  <span className="block h-3 w-2/3 rounded-full" style={{ background: brand }} />
                  <span className="mt-2 block h-10 rounded-lg opacity-30" style={{ background: brand }} />
                </span>
                <span className="flex items-center gap-2 font-semibold capitalize"><input type="radio" name="theme" checked={theme === t} onChange={toggle} /><Icon size={16} />{t}</span>
              </label>
            )
          })}
        </div>
      </section>
      <section className="card">
        <h2 className={heading}><Gauge className="text-accent" />Default page limit</h2>
        <div className="flex flex-wrap gap-3">
          {[10, 20, 30, 50].map((n) => (
            <label key={n} className={`cursor-pointer rounded-full border-2 px-5 py-2 font-bold ${limit === n ? 'border-accent text-accent' : 'border-line'}`}>
              <input type="radio" name="limit" className="sr-only" checked={limit === n} onChange={() => { setValue(n); setLimit(n) }} />{n} pages
            </label>
          ))}
        </div>
      </section>
      <section className="sev Critical p-5">
        <h2 className={heading}><Trash2 style={{ color: 'var(--tone)' }} />Audit history</h2>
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
      </section>
    </div>
  )
}
