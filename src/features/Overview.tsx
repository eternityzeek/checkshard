import { Link } from 'react-router'
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { analyze } from '../engine/rules'
import { categoryNames, score } from '../engine/score'
import { useCrawl } from './crawl'
import EmptyPage from './EmptyPage'
import ExportButtons from './ExportButtons'

export default function Overview() {
  const { results, facts, status } = useCrawl()
  if (!results.length || !facts || status === 'running') return <EmptyPage title="Audit overview" text="Scores appear after an audit finishes." />
  const issues = analyze(results, facts)
  const audit = score(results, issues)
  if (!audit) return <EmptyPage title="Audit overview" text="No page could be read, so there is no score." />
  const bySeverity = ['Critical', 'High', 'Medium', 'Low'].map((name) => ({ name, count: issues.filter((i) => i.severity === name).length }))
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Audit overview</h1>
      <p className="text-sm break-all text-muted">{results[0].finalUrl} · {results.length} addresses{status === 'cancelled' && ' · partial (cancelled)'}</p>
      <ExportButtons />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {[{ name: 'Overall', value: audit.overall }, ...audit.categories.map((c) => ({ name: categoryNames[c.id], value: c.value }))].map((s) => (
          <div key={s.name} className="rounded-md border border-line bg-surface p-4">
            <div className="text-sm text-muted">{s.name}</div>
            <div className={`ring ${s.value >= 80 ? 'good' : s.value >= 50 ? 'mid' : 'bad'}`} style={{ ['--v' as string]: s.value }}><span>{s.value}</span></div>
          </div>
        ))}
      </div>
      <section>
        <h2 className="mb-3 text-lg font-semibold">Findings by severity</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={bySeverity}>
            <XAxis dataKey="name" stroke="var(--muted)" />
            <YAxis allowDecimals={false} stroke="var(--muted)" />
            <Tooltip cursor={false} contentStyle={{ background: 'var(--surface)', borderColor: 'var(--line)' }} />
            <Bar dataKey="count" radius={[10, 10, 0, 0]}>{bySeverity.map((b) => <Cell key={b.name} fill={`var(--${b.name.toLowerCase()})`} />)}</Bar>
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section className="overflow-x-auto">
        <h2 className="text-lg font-semibold">How the score was worked out</h2>
        <p className="my-2 text-sm text-muted">Each category starts at 100. A rule removes Critical 60, High 30, Medium 15 or Low 5 points, scaled by the share of addresses affected. Notices remove nothing. Overall is Technical 35%, On-page 25%, Metadata 25%, Structure 15%. This is CheckShard’s own measure, not Google’s ranking.</p>
        <table className="w-full text-left text-sm">
          <thead className="text-muted"><tr>{['Rule', 'Category', 'Affected', 'Points lost'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
          <tbody>
            {audit.deductions.map((d) => (
              <tr key={d.name} className="border-t border-line"><td className="py-2 pr-3">{d.name}</td><td>{categoryNames[d.category]}</td><td>{d.affected}</td><td>{d.lost.toFixed(1)}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <Link to="/recommendations" className="text-accent underline">See recommendations</Link>
    </div>
  )
}
