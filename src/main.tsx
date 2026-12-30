import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import './index.css'
import Layout from './app/Layout'
import { pages } from './app/pages'
import Dashboard from './features/Dashboard'
import NewAudit from './features/NewAudit'
import Settings from './features/Settings'
import EmptyPage from './features/EmptyPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="new" element={<NewAudit />} />
          <Route path="settings" element={<Settings />} />
          {pages.filter((p) => p.empty).map((p) => (
            <Route key={p.path} path={p.path} element={<EmptyPage title={p.label} text={p.empty!} />} />
          ))}
          <Route path="*" element={<EmptyPage title="Page not found" text="Check the address, or pick a page from the menu." />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
