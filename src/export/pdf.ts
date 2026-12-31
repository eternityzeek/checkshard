import { jsPDF } from 'jspdf'
import autoTable, { type UserOptions } from 'jspdf-autotable'
import type { PageResult } from '../../shared/types'
import { analyze, type SiteFacts } from '../engine/rules'
import { categoryNames, score } from '../engine/score'

type RGB = [number, number, number]
const themes: Record<'dark' | 'light', Record<'bg' | 'surface' | 'line' | 'text' | 'muted' | 'brand' | 'on', RGB>> = {
  dark: { bg: [18, 18, 18], surface: [26, 26, 26], line: [48, 48, 48], text: [255, 255, 255], muted: [179, 179, 179], brand: [30, 215, 96], on: [0, 0, 0] },
  light: { bg: [250, 250, 245], surface: [255, 255, 252], line: [222, 222, 212], text: [28, 28, 26], muted: [93, 93, 86], brand: [251, 157, 80], on: [35, 18, 6] },
}
const order = ['Critical', 'High', 'Medium', 'Low']

export function downloadPdf(results: PageResult[], facts: SiteFacts, date: Date, partial: boolean) {
  const c = themes[document.documentElement.dataset.theme === 'light' ? 'light' : 'dark']
  const issues = analyze(results, facts).sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity))
  const audit = score(results, issues)
  const doc = new jsPDF()
  const width = doc.internal.pageSize.getWidth()
  const height = doc.internal.pageSize.getHeight()
  const paint = () => { doc.setFillColor(...c.bg).rect(0, 0, width, height, 'F') }
  // Paint every new page, including those the table plugin adds, before anything is drawn on it.
  const addPage = doc.addPage.bind(doc)
  doc.addPage = (...args: Parameters<typeof addPage>) => { addPage(...args); paint(); return doc }
  paint()

  // Brand, top right
  const s = 0.32, x = width - 49, y = 11
  doc.setFillColor(...c.brand).lines([[18, 4], [3, 14], [-11, 12], [-16, -8], [2, -14]], x + 9 * s, y + s, [s, s], 'F', true)
  doc.setDrawColor(...c.bg).setLineWidth(0.8).lines([[-7, 10.5], [6, 1], [-7, 13]], x + 19 * s, y + 3.5 * s, [s, s], 'S')
  doc.setFont('helvetica', 'bold').setFontSize(13).setTextColor(...c.text).text('CheckShard', x + 12, y + 7)

  doc.setFontSize(20).text('SEO audit report', 14, 30)
  doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...c.muted)
  const address: string[] = doc.splitTextToSize(results[0].finalUrl, width - 28)
  doc.text(address, 14, 38, { lineHeightFactor: 1.4 })
  let end = 38 + address.length * 5
  doc.text(`${date.toLocaleString('en-GB')}  |  ${results.length} addresses checked${partial ? '  |  partial crawl' : ''}`, 14, end + 2)
  doc.text('Rule-based score. It does not represent Google’s ranking.', 14, end + 8)
  end += 10

  const section = (title: string, head: string[], body: (string | number)[][], columnStyles: UserOptions['columnStyles'] = {}) => {
    let top = end + 12
    if (top > height - 55) { doc.addPage(); top = 20 }
    doc.setFont('helvetica', 'bold').setFontSize(13).setTextColor(...c.text).text(title, 14, top)
    autoTable(doc, {
      head: [head], body, startY: top + 4, theme: 'grid', columnStyles, rowPageBreak: 'avoid',
      margin: { top: 18, bottom: 26, left: 14, right: 14 },
      styles: { fontSize: 8.5, cellPadding: 3, overflow: 'linebreak', valign: 'top', fillColor: c.surface, textColor: c.text, lineColor: c.line, lineWidth: 0.2 },
      headStyles: { fillColor: c.brand, textColor: c.on, fontStyle: 'bold' },
    })
    end = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY
  }

  if (audit) section('Health score', ['Area', 'Score out of 100'], [['Overall', audit.overall], ...audit.categories.map((k) => [categoryNames[k.id], k.value])])
  section('Findings by severity', ['Severity', 'Findings'], order.map((v) => [v, issues.filter((i) => i.severity === v).length]))
  const rules = [...new Map(issues.map((i) => [i.rule, i])).values()]
  section('Issues and fixes', ['Issue', 'Severity', 'Why it matters', 'Suggested fix'],
    rules.map((i) => [i.name, i.severity + (i.informational ? ' (notice)' : ''), i.why, i.fix]), { 0: { cellWidth: 44 }, 1: { cellWidth: 22 }, 2: { cellWidth: 56 } })
  section('Affected pages', ['Issue', 'Page', 'Detail'], issues.map((i) => [i.name, i.url, i.detail]), { 0: { cellWidth: 44 }, 1: { cellWidth: 88 } })
  section('Crawled pages', ['Page', 'Status', 'Title', 'Words'], results.map((p) => [p.finalUrl, p.status, p.data?.title ?? '', p.data?.words ?? '']),
    { 0: { cellWidth: 80 }, 1: { cellWidth: 16 }, 3: { cellWidth: 16 } })

  const pages = doc.getNumberOfPages()
  for (let n = 1; n <= pages; n++) {
    doc.setPage(n)
    doc.setDrawColor(...c.line).setLineWidth(0.3).line(14, height - 19, width - 14, height - 19)
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(...c.muted)
    doc.text('Made by', 14, height - 13)
    doc.setTextColor(...(c === themes.dark ? c.brand : [164, 72, 10] as RGB)).textWithLink('Ahom Jawadur Rahman', 26, height - 13, { url: 'https://eternityzeek.github.io/' })
    doc.setTextColor(...c.muted).text('© 2026 Ahom Jawadur Rahman. All rights reserved. No reuse without written permission.', 14, height - 8)
    doc.text(`Page ${n} of ${pages}`, width - 14, height - 8, { align: 'right' })
  }
  doc.save('checkshard-report.pdf')
}
