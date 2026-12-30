import { expect, test } from 'vitest'
import type { PageData, PageResult } from '../../shared/types'
import { analyze } from './rules'

const site = { robotsStatus: 200, sitemapCount: 1 }
const data: PageData = {
  title: 'A clear and descriptive page title here', description: 'x'.repeat(100), h1: ['Main'], h2: ['Part'],
  canonical: 'https://a.com/', metaRobots: '', xRobots: 'max-image-preview:none', images: 0, missingAlt: 0,
  openGraph: { 'og:title': 't', 'og:description': 'd', 'og:image': 'i' }, jsonLd: 1, mixedContent: 0, words: 300, links: [], externalLinks: 0,
}
const page = (url: string, extra: Partial<PageData> = {}): PageResult =>
  ({ url, finalUrl: url, status: 200, redirects: [], data: { ...data, canonical: url, ...extra } })
const ids = (pages: PageResult[]) => analyze(pages, site).map((i) => i.rule)

test('a healthy page has no issues', () => expect(ids([page('https://a.com/')])).toEqual([]))
test('flags common page problems', () => {
  const found = ids([page('https://a.com/', { title: '', description: '', h1: [], metaRobots: 'noindex, follow', images: 2, missingAlt: 1, words: 100 })])
  expect(found).toEqual(expect.arrayContaining(['noTitle', 'noDescription', 'noH1', 'noindex', 'missingAlt', 'thin']))
})
test('flags duplicates and broken links', () => {
  const home = page('https://a.com/', { links: ['https://a.com/x'] })
  const broken: PageResult = { url: 'https://a.com/x', finalUrl: 'https://a.com/x', status: 404, redirects: [] }
  const found = ids([home, page('https://a.com/b'), broken])
  expect(found).toEqual(expect.arrayContaining(['dupTitle', 'dupDescription', 'httpError']))
})
test('skips content checks for script-only pages', () => {
  const found = ids([page('https://a.com/', { words: 5, h1: [] })])
  expect(found).toContain('jsOnly')
  expect(found).not.toContain('noH1')
})
