import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { pages } from './pages'
import { useTheme } from './theme'

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { theme, toggle } = useTheme()
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])

  const iconButton = 'rounded-md border border-line p-2 text-muted hover:text-text'
  return (
    <div className="min-h-screen lg:pl-60">
      <aside className={`fixed inset-y-0 left-0 z-20 w-60 border-r border-line bg-surface p-4 transition-all lg:visible lg:translate-x-0 ${open ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}>
        <div className="mb-8 flex items-center justify-between">
          <span className="flex items-center gap-2 font-display text-lg font-bold">
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
              <path d="M4 1h10l4 8-9 12-7-11z" fill="var(--accent)" /><path d="M14 1l4 8-9 12z" fill="var(--violet)" />
            </svg>
            CheckShard
          </span>
          <button className={`${iconButton} lg:hidden`} onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav aria-label="Main" className="space-y-1">
          {pages.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} end className={({ isActive }) =>
              `flex items-center gap-3 rounded-md border-l-2 px-3 py-2 text-sm ${isActive ? 'border-accent bg-bg font-medium' : 'border-transparent text-muted hover:text-text'}`}>
              <Icon size={17} aria-hidden="true" />{label}
            </NavLink>
          ))}
        </nav>
      </aside>
      {open && <div className="fixed inset-0 z-10 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
      <header className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-8">
        <button className={`${iconButton} lg:invisible`} onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}><Menu size={18} /></button>
        <button className={iconButton} onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8"><Outlet context={{ theme, toggle }} /></main>
    </div>
  )
}
