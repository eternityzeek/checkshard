import { load } from 'cheerio'
import { siteKey, type PageData } from '../shared/types.js'

export function parse(html: string, base: string, xRobots: string): PageData {
  const $ = load(html)
  const text = (s: string) => $(s).map((_, e) => $(e).text().trim().slice(0, 500)).get().slice(0, 30)
  const meta = (name: string) => $(`meta[name="${name}" i]`).attr('content')?.trim() ?? ''
  const baseHref = new URL($('base[href]').attr('href') ?? base, base).href
  const links = new Set<string>()
  let externalLinks = 0
  $('a[href]').each((_, e) => {
    try {
      const u = new URL($(e).attr('href')!, baseHref)
      if (!['http:', 'https:'].includes(u.protocol)) return
      u.hash = ''
      if (u.pathname.startsWith('/cdn-cgi/')) return // Cloudflare helper links, not real pages
      if (siteKey(u.href) === siteKey(base)) links.add(u.href)
      else externalLinks++
    } catch { /* invalid href */ }
  })
  const openGraph: Record<string, string> = {}
  $('meta[property^="og:"]').each((_, e) => { openGraph[$(e).attr('property')!] = $(e).attr('content') ?? '' })
  const data = {
    title: $('head title').first().text().trim().slice(0, 500), description: meta('description').slice(0, 1000),
    h1: text('h1'), h2: text('h2'), canonical: $('link[rel="canonical" i]').attr('href') ?? '',
    metaRobots: meta('robots'), xRobots, images: $('img').length, missingAlt: $('img:not([alt])').length,
    openGraph, jsonLd: $('script[type="application/ld+json"]').length,
    mixedContent: base.startsWith('https:') ? $('img[src^="http:"],script[src^="http:"],iframe[src^="http:"],link[rel="stylesheet"][href^="http:"]').length : 0,
    links: [...links].slice(0, 500), externalLinks,
  }
  $('script,style,noscript').remove()
  return { ...data, words: $('body').text().split(/\s+/).filter(Boolean).length }
}
