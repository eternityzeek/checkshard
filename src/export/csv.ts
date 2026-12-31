import type { PageResult } from '../../shared/types'

// A leading = + - @ can run as a spreadsheet formula, and page text is untrusted.
export function cell(value: unknown) {
  let text = String(value ?? '')
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

export function downloadCsv(results: PageResult[]) {
  const head = ['URL', 'Final URL', 'Status', 'Redirects', 'Title', 'Meta description', 'H1', 'Canonical', 'Words', 'Images', 'Missing alt', 'Internal links', 'Error']
  const rows = results.map((p) => [p.url, p.finalUrl, p.status, p.redirects.length, p.data?.title, p.data?.description,
    p.data?.h1.join(' | '), p.data?.canonical, p.data?.words, p.data?.images, p.data?.missingAlt, p.data?.links.length, p.error])
  const csv = '\ufeff' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  link.download = 'checkshard-pages.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
