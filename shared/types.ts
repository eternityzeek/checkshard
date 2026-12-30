export interface Hop { url: string; status: number }
export interface PageData {
  title: string; description: string; h1: string[]; h2: string[]; canonical: string
  metaRobots: string; xRobots: string; images: number; missingAlt: number
  openGraph: Record<string, string>; jsonLd: number; mixedContent: number; words: number
  links: string[]; externalLinks: number
}
export interface PageResult { url: string; finalUrl: string; status: number; redirects: Hop[]; data?: PageData; error?: string }
export interface RobotsResult { origin: string; robots: string; robotsStatus: number; sitemapUrls: string[] }
export const siteKey = (url: string) => new URL(url).hostname.replace(/^www\./, '')
