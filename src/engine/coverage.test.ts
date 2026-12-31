import { expect, test } from 'vitest'
import type { PageData, PageResult } from '../../shared/types'
import { cell } from '../export/csv'
import { analyze, type RuleId, type SiteFacts } from './rules'
import { score } from './score'

const ok = { robotsStatus: 200, sitemapCount: 1 }
const data: PageData = {
  title: 'A clear and descriptive page title here', description: 'x'.repeat(100), h1: ['Main'], h2: ['Part'], canonical: '',
  metaRobots: '', xRobots: '', images: 0, missingAlt: 0, openGraph: { 'og:title': 't', 'og:description': 'd', 'og:image': 'i' },
  jsonLd: 1, mixedContent: 0, words: 300, links: [], externalLinks: 0,
}
const page = (path = '', d: Partial<PageData> = {}, p: Partial<PageResult> = {}): PageResult => {
  const url = `https://a.com/${path}`
  return { url, finalUrl: url, status: 200, redirects: [], data: { ...data, canonical: url, ...d }, ...p }
}
const hop = { url: 'https://a.com/o', status: 301 }

const cases: [RuleId, PageResult[], SiteFacts?][] = [
  ['httpError', [page('', {}, { status: 404, data: undefined })]],
  ['fetchFailed', [page('', {}, { status: 0, error: 'x', data: undefined })]],
  ['noHttps', [page('', {}, { finalUrl: 'http://a.com/' })]],
  ['redirectChain', [page('', {}, { redirects: [hop, hop] })]],
  ['noindex', [page('', { xRobots: 'googlebot: noindex' })]],
  ['noCanonical', [page('', { canonical: '' })]],
  ['otherCanonical', [page('', { canonical: 'https://a.com/z' })]],
  ['mixedContent', [page('', { mixedContent: 1 })]],
  ['noRobots', [page()], { ...ok, robotsStatus: 404 }],
  ['noSitemap', [page()], { ...ok, sitemapCount: 0 }],
  ['noJsonLd', [page('', { jsonLd: 0 })]],
  ['jsOnly', [page('', { words: 3 })]],
  ['noTitle', [page('', { title: '' })]],
  ['titleLength', [page('', { title: 'Short' })]],
  ['dupTitle', [page(), page('b')]],
  ['noDescription', [page('', { description: '' })]],
  ['descriptionLength', [page('', { description: 'Short' })]],
  ['dupDescription', [page(), page('b')]],
  ['openGraph', [page('', { openGraph: {} })]],
  ['noH1', [page('', { h1: [] })]],
  ['manyH1', [page('', { h1: ['a', 'b'] })]],
  ['noH2', [page('', { h2: [], words: 600 })]],
  ['missingAlt', [page('', { images: 1, missingAlt: 1 })]],
  ['thin', [page('', { words: 100 })]],
  ['urlShape', [page('A_b')]],
  ['orphan', [page(), page('b')]],
  ['fewLinks', [page('', { links: ['https://a.com/b'] }), page('b')]],
]
test.each(cases)('rule %s fires', (rule, pages, facts = ok) => expect(analyze(pages, facts).map((i) => i.rule)).toContain(rule))

test('score deducts for a high severity problem and is empty without pages', () => {
  const pages = [page('', { title: '' })]
  expect(score(pages, analyze(pages, ok))!.categories.find((c) => c.id === 'metadata')!.value).toBe(70)
  expect(score([], [])).toBeNull()
})
test('CSV cells cannot start a formula', () => {
  expect(cell('=1+1')).toBe(`"'=1+1"`)
  expect(cell('say "hi"')).toBe('"say ""hi"""')
})
