import { useOutletContext } from 'react-router'
import type { Theme } from '../app/theme'

export default function Settings() {
  const { theme, toggle } = useOutletContext<{ theme: Theme; toggle: () => void }>()
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Settings</h1>
      <fieldset className="flex gap-6">
        <legend className="mb-2 text-sm text-muted">Theme</legend>
        {(['dark', 'light'] as const).map((t) => (
          <label key={t} className="flex items-center gap-2 capitalize">
            <input type="radio" name="theme" checked={theme === t} onChange={toggle} />{t}
          </label>
        ))}
      </fieldset>
    </div>
  )
}
