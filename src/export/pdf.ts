import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { PageResult } from '../../shared/types'
import { analyze, type SiteFacts } from '../engine/rules'
import { categoryNames, score } from '../engine/score'

const order = ['Critical', 'High', 'Medium', 'Low']

export function downloadPdf(results: PageResult[], facts: SiteFacts, date: Date, partial: boolean) {
  const issues = analyze(results, facts).sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity))
  const audit = score(results, issues)
  const doc = new jsPDF()
  doc.setFontSize(18).text('CheckShard SEO audit', 14, 18)
  doc.setFontSize(10).text(doc.splitTextToSize(results[0].finalUrl, 180), 14, 26)
  doc.text(`${date.toLocaleString('en-GB')}  |  ${results.length} addresses${partial ? '  |  partial crawl' : ''}`, 14, 38)
  doc.text('Rule-based score. It does not represent Google’s ranking.', 14, 44)
  const table = (head: string[], body: (string | number)[][]) => {
    const last = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
    autoTable(doc, { head: [head], body, startY: last ? last.finalY + 8 : 50, styles: { fontSize: 8, overflow: 'linebreak' } })
  }
  if (audit) table(['Area', 'Score out of 100'], [['Overall', audit.overall], ...audit.categories.map((c) => [categoryNames[c.id], c.value])])
  table(['Severity', 'Findings'], order.map((s) => [s, issues.filter((i) => i.severity === s).length]))
  const rules = [...new Map(issues.map((i) => [i.rule, i])).values()]
  table(['Issue', 'Severity', 'Why it matters', 'Suggested fix'], rules.map((i) => [i.name, i.severity + (i.informational ? ' (notice)' : ''), i.why, i.fix]))
  table(['Issue', 'Affected page', 'Detail'], issues.map((i) => [i.name, i.url, i.detail]))
  table(['Page', 'Status', 'Title', 'Words'], results.map((p) => [p.finalUrl, p.status, p.data?.title ?? '', p.data?.words ?? '']))
  doc.save('checkshard-report.pdf')
}
