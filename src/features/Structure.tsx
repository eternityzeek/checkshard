import { useMemo } from 'react'
import { forceCenter, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationNodeDatum } from 'd3-force'
import { linkGraph } from '../engine/structure'
import { useCrawl } from './crawl'
import EmptyPage from './EmptyPage'

export default function Structure() {
  const { results, status } = useCrawl()
  const graph = useMemo(() => {
    const g = linkGraph(results)
    const nodes: SimulationNodeDatum[] = g.urls.map(() => ({}))
    forceSimulation(nodes)
      .force('link', forceLink(g.edges.map(([source, target]) => ({ source, target }))).distance(90).strength(0.05))
      .force('charge', forceManyBody().strength(-220)).force('center', forceCenter(0, 0))
      .force('x', forceX(0).strength(0.05)).force('y', forceY(0).strength(0.05))
      .stop().tick(250)
    return { ...g, nodes }
  }, [results])
  if (!graph.urls.length || status === 'running') return <EmptyPage title="Site structure" text="The link graph appears after an audit finishes." />
  const reach = Math.max(60, ...graph.nodes.flatMap((n) => [Math.abs(n.x!), Math.abs(n.y!)])) + 20
  const ranked = graph.urls.map((url, i) => ({ url, count: graph.incoming[i] })).sort((a, b) => b.count - a.count)
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Site structure</h1>
      <p className="text-sm text-muted">{graph.urls.length} pages, {graph.edges.length} internal links between them. Bigger dots receive more links; violet dots receive one or none. Hover a dot for its address.</p>
      <svg viewBox={`${-reach} ${-reach} ${reach * 2} ${reach * 2}`} className="max-h-[36rem] w-full rounded-md border border-line bg-surface" role="img" aria-label="Internal link graph. The table below lists the same link counts.">
        {graph.edges.map(([a, b]) => <line key={`${a}-${b}`} x1={graph.nodes[a].x} y1={graph.nodes[a].y} x2={graph.nodes[b].x} y2={graph.nodes[b].y} stroke="var(--muted)" strokeOpacity={0.15} />)}
        {graph.nodes.map((n, i) => (
          <circle key={i} cx={n.x} cy={n.y} r={4 + Math.sqrt(graph.incoming[i])} fill={graph.incoming[i] < 2 ? 'var(--violet)' : 'var(--accent)'}>
            <title>{graph.urls[i]} ({graph.incoming[i]} incoming)</title>
          </circle>
        ))}
      </svg>
      <table className="w-full text-left text-sm">
        <thead className="text-muted"><tr><th className="py-2">Page, most linked first</th><th>Incoming links</th></tr></thead>
        <tbody>{ranked.map((r) => <tr key={r.url} className="border-t border-line"><td className="py-2 pr-3 break-all">{r.url}</td><td>{r.count}</td></tr>)}</tbody>
      </table>
    </div>
  )
}
