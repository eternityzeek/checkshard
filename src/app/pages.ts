import { FileSearch, FileText, Gauge, LayoutDashboard, Lightbulb, Network, PlusCircle, Settings, Wrench } from 'lucide-react'

export const pages = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/new', label: 'New audit', icon: PlusCircle },
  { path: '/overview', label: 'Audit overview', icon: Gauge, empty: 'Scores and an issue summary appear here after an audit.' },
  { path: '/pages', label: 'Pages', icon: FileText, empty: 'Every crawled page and its status code appears here.' },
  { path: '/on-page', label: 'On-page SEO', icon: FileSearch, empty: 'Title, heading and image findings appear here.' },
  { path: '/technical', label: 'Technical SEO', icon: Wrench, empty: 'HTTPS, redirect, sitemap and indexing checks appear here.' },
  { path: '/structure', label: 'Site structure', icon: Network, empty: 'The internal link graph appears here.' },
  { path: '/recommendations', label: 'Recommendations', icon: Lightbulb, empty: 'Prioritized fixes appear here.' },
  { path: '/settings', label: 'Settings', icon: Settings },
]
