import { useMemo } from 'react'
import { ROADMAP } from '../../data/roadmap'
import { layout, NODE_H, NODE_W, prereqEdges, relatedEdges, relationTo, type Rel } from './graph'
import { techProgress } from './paths'

const stroke: Record<Rel, string> = { selected: '#7c5cff', before: '#f59e0b', after: '#3b82f6', related: '#10b981', none: 'var(--line)' }

// Relationship map: columns are prerequisite depth (left = learn first). Click a technology to see what comes before and after it.
export default function RelationMap({ selected, onSelect, completed }: { selected: string | null; onSelect: (id: string) => void; completed: string[] }) {
  const title = useMemo(() => Object.fromEntries(ROADMAP.map((c) => [c.id, c.title])), [])
  const lay = useMemo(() => layout(ROADMAP.map((c) => c.id)), [])
  if (!lay) return <p className="text-sm text-rose-500">The prerequisite data contains a cycle, so the map cannot be drawn.</p>
  const pos = Object.fromEntries(lay.nodes.map((n) => [n.id, n]))
  const edges = [...prereqEdges().map((e) => ({ ...e, dash: false })), ...relatedEdges().map((e) => ({ ...e, dash: true }))]
  // A prerequisite edge is "before" when both ends are in the selected technology's prerequisite chain (selected included),
  // "after" when both ends are in its dependents chain; a dashed edge touching the selection is "related".
  const edgeRel = (e: { from: string; to: string; dash: boolean }): Rel => {
    if (!selected) return 'none'
    if (e.dash) return e.from === selected || e.to === selected ? 'related' : 'none'
    const inBefore = (x: string) => x === selected || relationTo(selected, x) === 'before'
    const inAfter = (x: string) => x === selected || relationTo(selected, x) === 'after'
    if (inBefore(e.from) && inBefore(e.to)) return 'before'
    if (inAfter(e.from) && inAfter(e.to)) return 'after'
    return 'none'
  }
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-3 text-xs text-muted" aria-label="Legend">
        <span><i className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: stroke.selected }} />selected</span>
        <span><i className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: stroke.before }} />learn before</span>
        <span><i className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: stroke.after }} />builds on it</span>
        <span><i className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: stroke.related }} />related (dashed)</span>
        <span>Left to right = learn first to later. Filled = all available lessons done.</span>
      </div>
      <div className="overflow-x-auto rounded-xl border border-line bg-bg p-2">
        <svg width={lay.width} height={lay.height} role="group" aria-label="Technology relationship map" style={{ minWidth: lay.width }}>
          {edges.map((e, i) => {
            const a = pos[e.from], b = pos[e.to]
            if (!a || !b) return null
            const x1 = a.x + NODE_W, y1 = a.y + NODE_H / 2, x2 = b.x, y2 = b.y + NODE_H / 2
            const r = edgeRel(e)
            const d = x2 > x1 ? `M${x1},${y1} C${x1 + 28},${y1} ${x2 - 28},${y2} ${x2},${y2}` : `M${a.x + NODE_W / 2},${a.y + NODE_H} Q${a.x + NODE_W / 2},${(a.y + b.y) / 2 + 20} ${b.x + NODE_W / 2},${b.y}`
            return <path key={i} d={d} fill="none" stroke={stroke[r]} strokeWidth={r === 'none' ? 1 : 2} strokeDasharray={e.dash ? '4 3' : undefined} opacity={selected && r === 'none' ? 0.35 : 1} />
          })}
          {lay.nodes.map((n) => {
            const rel = relationTo(selected, n.id)
            const cat = ROADMAP.find((c) => c.id === n.id)!
            const st = techProgress(cat, completed)
            const dim = selected && rel === 'none'
            return (
              <g key={n.id} transform={`translate(${n.x},${n.y})`} role="button" tabIndex={0} aria-pressed={selected === n.id} aria-label={`${title[n.id]}, ${rel === 'none' ? 'not related to the selection' : rel}`}
                onClick={() => onSelect(n.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(n.id) } }} className="cursor-pointer outline-none" opacity={dim ? 0.4 : 1}>
                <rect width={NODE_W} height={NODE_H} rx={8} fill={st.state === 'done' ? 'rgba(16,185,129,.25)' : 'var(--panel)'} stroke={stroke[rel]} strokeWidth={rel === 'none' ? 1 : 2} />
                <text x={NODE_W / 2} y={NODE_H / 2 + 4} textAnchor="middle" fontSize={11} fontWeight={rel === 'selected' ? 700 : 500} fill="var(--fg)">{title[n.id].length > 20 ? title[n.id].slice(0, 19) + '…' : title[n.id]}</text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
