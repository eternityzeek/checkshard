import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import './index.css'
import Layout from './app/Layout'
import { pages } from './app/pages'
import Dashboard from './features/Dashboard'
import NewAudit from './features/NewAudit'
import Settings from './features/Settings'
import Pages from './features/Pages'
import Issues from './features/Issues'
const Overview = lazy(() => import('./features/Overview'))
const Structure = lazy(() => import('./features/Structure'))
import { CrawlProvider } from './features/crawl'
import EmptyPage from './features/EmptyPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CrawlProvider><BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="new" element={<NewAudit />} />
          <Route path="settings" element={<Settings />} />
          <Route path="pages" element={<Pages />} />
          <Route path="on-page" element={<Issues key="on-page" title="On-page SEO" categories={['onpage', 'metadata']} />} />
          <Route path="technical" element={<Issues key="technical" title="Technical SEO" categories={['technical']} />} />
          <Route path="overview" element={<Suspense fallback={<p>Loading…</p>}><Overview /></Suspense>} />
          <Route path="structure" element={<Suspense fallback={<p>Loading…</p>}><Structure /></Suspense>} />
          <Route path="recommendations" element={<Issues key="rec" title="Recommendations" categories={['technical', 'onpage', 'metadata', 'structure']} />} />
          {pages.filter((p) => p.empty && !['/pages', '/on-page', '/technical', '/overview', '/structure', '/recommendations'].includes(p.path)).map((p) => (
            <Route key={p.path} path={p.path} element={<EmptyPage title={p.label} text={p.empty!} />} />
          ))}
          <Route path="*" element={<EmptyPage title="Page not found" text="Check the address, or pick a page from the menu." />} />
        </Route>
      </Routes>
    </BrowserRouter></CrawlProvider>
  </StrictMode>,
)
