import type { PageResult } from '../../shared/types'
import { linkGraph } from './structure'

export type Severity = 'Critical' | 'High' | 'Medium' | 'Low'
export type Category = 'onpage' | 'metadata' | 'technical' | 'structure'
export interface SiteFacts { robotsStatus: number; sitemapCount: number }

// [category, severity, informational, name, why it matters, suggested fix]
const RULES = {
  httpError: ['technical', 'Critical', false, 'Page returns an error', 'Visitors and crawlers cannot use it.', 'Restore the page, redirect it, or remove links to it.'],
  fetchFailed: ['technical', 'Medium', true, 'Page could not be checked', 'It may be blocked, slow or too large.', 'Open it manually and check server access rules.'],
  noHttps: ['technical', 'Critical', false, 'Page is not served over HTTPS', 'Traffic can be read or altered.', 'Install a certificate and redirect HTTP to HTTPS.'],
  redirectChain: ['technical', 'Medium', false, 'Redirect chain', 'Extra hops slow crawling and loading.', 'Redirect straight to the final address.'],
  noindex: ['technical', 'High', true, 'Page is set to noindex', 'It is kept out of search results.', 'Remove noindex if the page should appear in search.'],
  noCanonical: ['technical', 'Low', false, 'No canonical tag', 'Search engines must guess the preferred address.', 'Add a canonical link to the preferred URL.'],
  otherCanonical: ['technical', 'Medium', true, 'Canonical points elsewhere', 'The other URL may be indexed instead.', 'Confirm this is intentional.'],
  mixedContent: ['technical', 'High', false, 'Mixed content', 'Browsers may block insecure resources.', 'Load every resource over HTTPS.'],
  noRobots: ['technical', 'Low', true, 'No robots.txt found', 'You cannot guide crawlers without it.', 'Add /robots.txt if you need crawl rules.'],
  noSitemap: ['technical', 'Medium', false, 'No sitemap URLs found', 'Some pages may be discovered late.', 'Publish an XML sitemap and list it in robots.txt.'],
  noJsonLd: ['technical', 'Low', true, 'No JSON-LD structured data', 'It can help search engines understand a page.', 'Add schema.org data where it fits.'],
  jsOnly: ['technical', 'Medium', true, 'Little content without JavaScript', 'CheckShard does not run scripts, so content checks were skipped.', 'Check the rendered page; consider server rendering or prerendering.'],
  noTitle: ['metadata', 'High', false, 'Missing title', 'The title is a main signal and search result headline.', 'Write a unique, descriptive title.'],
  titleLength: ['metadata', 'Low', true, 'Title length outside 30–60 characters', 'It may be cut off or say too little.', 'Aim for a concise, specific title.'],
  dupTitle: ['metadata', 'Medium', false, 'Duplicate title', 'Pages are hard to tell apart.', 'Give each page its own title.'],
  noDescription: ['metadata', 'Medium', false, 'Missing meta description', 'You lose control of the likely snippet.', 'Summarise the page in one or two sentences.'],
  descriptionLength: ['metadata', 'Low', true, 'Description length outside 70–160 characters', 'It may be cut off or say too little.', 'Adjust the summary length.'],
  dupDescription: ['metadata', 'Low', false, 'Duplicate meta description', 'Snippets do not distinguish pages.', 'Write one per page.'],
  openGraph: ['metadata', 'Low', false, 'Incomplete Open Graph tags', 'Shared links may preview poorly.', 'Add og:title, og:description and og:image.'],
  noH1: ['onpage', 'High', false, 'Missing H1', 'The main topic is unclear.', 'Add one clear H1.'],
  manyH1: ['onpage', 'Low', true, 'Multiple H1 headings', 'The main topic may be diluted.', 'Check that the heading outline is intentional.'],
  noH2: ['onpage', 'Low', true, 'Long page without H2 headings', 'It is harder to scan.', 'Split content into headed sections.'],
  missingAlt: ['onpage', 'Medium', false, 'Images without alt attributes', 'Screen readers and image search lack context.', 'Describe each image; use alt="" if decorative.'],
  thin: ['onpage', 'Medium', true, 'Under 200 words', 'The page may not answer the visitor’s question.', 'Expand it if the topic needs more.'],
  urlShape: ['onpage', 'Low', true, 'Hard-to-read URL', 'Capitals, underscores or long paths are error-prone.', 'Prefer short, lowercase, hyphenated paths.'],
  orphan: ['structure', 'Medium', false, 'No internal links from crawled pages', 'Visitors and crawlers may not find it.', 'Link to it from a relevant page.'],
  fewLinks: ['structure', 'Low', false, 'Only one internal link', 'The page looks unimportant and is easy to lose.', 'Add links from related pages.'],
} as const

export type RuleId = keyof typeof RULES
export interface Issue { rule: RuleId; url: string; detail: string; category: Category; severity: Severity; informational: boolean; name: string; why: string; fix: string }

export function analyze(results: PageResult[], site: SiteFacts): Issue[] {
  const issues: Issue[] = []
  const add = (rule: RuleId, url: string, detail = '') => {
    const [category, severity, informational, name, why, fix] = RULES[rule]
    issues.push({ rule, url, detail, category, severity, informational, name, why, fix })
  }
  const titles = new Map<string, string[]>()
  const descriptions = new Map<string, string[]>()
  const done = new Set<string>()
  const root = results[0]?.finalUrl
  if (root) {
    if (site.robotsStatus >= 400) add('noRobots', root)
    if (!site.sitemapCount) add('noSitemap', root)
  }
  for (const page of results) {
    const url = page.finalUrl
    if (page.redirects.length > 1) add('redirectChain', page.url, `${page.redirects.length} redirects`)
    if (page.status >= 400) {
      const from = results.filter((p) => p.data?.links.includes(page.url)).map((p) => p.finalUrl)
      add('httpError', page.url, `Status ${page.status}${from.length ? `, linked from ${from.slice(0, 3).join(', ')}` : ''}`)
    }
    if (page.error) add('fetchFailed', page.url, page.error)
    const d = page.data
    if (!d || done.has(url)) continue // two addresses can redirect to one page
    done.add(url)
    if (url.startsWith('http:')) add('noHttps', url)
    // "bot:" prefixes target one crawler; values such as max-image-preview:none are not noindex
    const noindex = /(^|,)\s*([\w-]*bot[\w-]*:\s*)?(noindex|none)\s*(?=,|$)/i
    const hidden = noindex.test(d.metaRobots) || noindex.test(d.xRobots)
    if (hidden) add('noindex', url)
    let canonical = ''
    try { if (d.canonical) canonical = new URL(d.canonical, url).href } catch { /* invalid */ }
    if (!canonical) add('noCanonical', url)
    else if (canonical !== url) add('otherCanonical', url, canonical)
    if (d.mixedContent) add('mixedContent', url, `${d.mixedContent} insecure references`)
    if (!d.jsonLd) add('noJsonLd', url)

    const primary = !hidden && (!canonical || canonical === url)
    const group = (map: Map<string, string[]>, key: string) => { if (primary) map.set(key, [...(map.get(key) ?? []), url]) }
    if (!d.title) add('noTitle', url)
    else {
      group(titles, d.title)
      if (d.title.length < 30 || d.title.length > 60) add('titleLength', url, `${d.title.length} characters`)
    }
    if (!d.description) add('noDescription', url)
    else {
      group(descriptions, d.description)
      if (d.description.length < 70 || d.description.length > 160) add('descriptionLength', url, `${d.description.length} characters`)
    }
    const missingOg = ['og:title', 'og:description', 'og:image'].filter((k) => !d.openGraph[k])
    if (missingOg.length) add('openGraph', url, `Missing ${missingOg.join(', ')}`)
    const { pathname } = new URL(url)
    if (/[A-Z_]/.test(pathname.replace(/%[0-9A-F]{2}/gi, '')) || pathname.length > 100) add('urlShape', url)

    if (d.words < 50 && !d.links.length) { add('jsOnly', url); continue }
    const h1 = d.h1.filter(Boolean).length
    if (!h1) add('noH1', url)
    if (h1 > 1) add('manyH1', url, `${h1} H1 headings`)
    if (!d.h2.length && d.words > 500) add('noH2', url)
    if (d.missingAlt) add('missingAlt', url, `${d.missingAlt} of ${d.images} images`)
    if (d.words < 200) add('thin', url, `${d.words} words`)
  }
  const graph = linkGraph(results)
  graph.urls.forEach((u, i) => {
    if (u !== root && graph.incoming[i] < 2) add(graph.incoming[i] ? 'fewLinks' : 'orphan', u)
  })
  for (const [rule, map] of [['dupTitle', titles], ['dupDescription', descriptions]] as const)
    for (const [value, urls] of map) if (urls.length > 1) urls.forEach((u) => add(rule, u, value))
  return issues
}
