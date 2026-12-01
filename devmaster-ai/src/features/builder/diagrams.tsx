import { templateById, type ArchId } from './templates'
import type { ErdRel, ErdTable } from './generate'
import type { Project } from './types'

const BOX = 'var(--panel2)', LINE = 'var(--line)', FG = 'var(--fg)', MUTED = 'var(--muted)', BRAND = '#7c5cff'

export interface Layer { title: string; boxes: string[] }

export function archLayers(p: Project, id: ArchId): Layer[] {
  const t = templateById(p.templateId)
  const mods = t.modules.slice(0, 5)
  const clients = ['Web app', ...(t.platform === 'mobile' || p.flags.mobile ? ['Mobile app'] : []), ...(t.roles.length > 2 ? ['Admin panel'] : [])]
  switch (id) {
    case 'monolith': return [{ title: 'Clients', boxes: clients }, { title: 'Edge', boxes: ['HTTPS / Nginx'] }, { title: 'One application', boxes: mods.length ? mods : ['Core module'] }, { title: 'Data', boxes: ['Database', 'File storage'] }]
    case 'modular': return [{ title: 'Clients', boxes: clients }, { title: 'Edge', boxes: ['HTTPS / Nginx', 'WAF / rate limit'] }, { title: 'Modular monolith', boxes: mods }, { title: 'Async', boxes: ['Queue + workers', 'Cache'] }, { title: 'Data', boxes: ['Database', 'File storage'] }]
    case 'microservices': return [{ title: 'Clients', boxes: clients }, { title: 'Gateway', boxes: ['API gateway', 'Auth service'] }, { title: 'Services', boxes: mods.slice(0, 4).map((m) => m.split(' ')[0] + ' service') }, { title: 'Messaging', boxes: ['Message broker'] }, { title: 'Data per service', boxes: ['DB per service', 'Cache'] }]
    case 'event': return [{ title: 'Clients', boxes: clients }, { title: 'API', boxes: ['API / app server'] }, { title: 'Event bus', boxes: ['Queue / stream'] }, { title: 'Consumers', boxes: mods.slice(0, 3).map((m) => m.split(' ')[0] + ' worker').concat(['Notifier']) }, { title: 'Data', boxes: ['Database', 'Search / vector store'] }]
    case 'serverless': return [{ title: 'Clients', boxes: clients }, { title: 'Edge', boxes: ['CDN', 'API gateway'] }, { title: 'Functions', boxes: mods.slice(0, 4).map((m) => m.split(' ')[0] + ' function') }, { title: 'Managed services', boxes: ['Managed DB', 'Object storage', 'Queue'] }]
  }
}

export function LayeredDiagram({ layers }: { layers: Layer[] }) {
  const colW = 170, gap = 56, boxH = 36, rowGap = 12
  const maxRows = Math.max(...layers.map((l) => l.boxes.length))
  const H = 36 + maxRows * (boxH + rowGap) + 10
  const W = layers.length * colW + (layers.length - 1) * gap + 20
  const cy = 30 + (maxRows * (boxH + rowGap) - rowGap) / 2
  const pos = (li: number, bi: number, n: number) => ({ x: 10 + li * (colW + gap), y: 30 + ((maxRows - n) * (boxH + rowGap)) / 2 + bi * (boxH + rowGap) })
  return (
    <div className="overflow-x-auto"><svg role="img" aria-label="Architecture diagram" viewBox={`0 0 ${W} ${H}`} style={{ minWidth: Math.min(W, 640), width: '100%' }}>
      <defs><marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill={MUTED} /></marker></defs>
      {layers.map((l, li) => (<g key={l.title}>
        <text x={10 + li * (colW + gap) + colW / 2} y={16} textAnchor="middle" fontSize="11" fontWeight="700" fill={MUTED}>{l.title.toUpperCase()}</text>
        {l.boxes.map((b, bi) => { const { x, y } = pos(li, bi, l.boxes.length); return (<g key={b}>
          <rect x={x} y={y} width={colW} height={boxH} rx={9} fill={BOX} stroke={li === 2 ? BRAND : LINE} />
          <text x={x + colW / 2} y={y + boxH / 2 + 4} textAnchor="middle" fontSize="12" fill={FG}>{b.length > 24 ? b.slice(0, 23) + '…' : b}</text></g>) })}
        {li < layers.length - 1 && <line x1={10 + li * (colW + gap) + colW} y1={cy} x2={10 + (li + 1) * (colW + gap) - 2} y2={cy} stroke={MUTED} strokeWidth={1.5} markerEnd="url(#arr)" />}
      </g>))}
    </svg></div>
  )
}

export function SequenceDiagram({ title, steps }: { title: string; steps: [string, string, string][] }) {
  const actors = [...new Set(steps.flatMap((s) => [s[0], s[1]]))]
  const colW = 150, W = actors.length * colW, H = 70 + steps.length * 40
  const x = (a: string) => actors.indexOf(a) * colW + colW / 2
  return (
    <div className="overflow-x-auto"><svg role="img" aria-label={`Sequence diagram: ${title}`} viewBox={`0 0 ${W} ${H}`} style={{ minWidth: Math.min(W, 640), width: '100%' }}>
      <defs><marker id="sarr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill={BRAND} /></marker></defs>
      {actors.map((a) => (<g key={a}><rect x={x(a) - 55} y={4} width={110} height={28} rx={8} fill={BOX} stroke={LINE} /><text x={x(a)} y={22} textAnchor="middle" fontSize="12" fill={FG}>{a}</text><line x1={x(a)} y1={32} x2={x(a)} y2={H - 8} stroke={LINE} strokeDasharray="4 4" /></g>))}
      {steps.map(([f, t, label], i) => { const y = 62 + i * 40, self = f === t; return (<g key={i}>
        {self ? <path d={`M${x(f)} ${y} h30 v14 h-30`} fill="none" stroke={BRAND} markerEnd="url(#sarr)" /> : <line x1={x(f)} y1={y} x2={x(t) + (x(t) > x(f) ? -2 : 2)} y2={y} stroke={BRAND} strokeWidth={1.5} markerEnd="url(#sarr)" />}
        <text x={(x(f) + x(t)) / 2 + (self ? 40 : 0)} y={y - 5} textAnchor="middle" fontSize="11" fill={FG}>{`${i + 1}. ${label}`}</text></g>) })}
    </svg></div>
  )
}

export function ErdDiagram({ tables, rels }: { tables: ErdTable[]; rels: ErdRel[] }) {
  const cols = 3, w = 190, rowH = 15, gapX = 50, gapY = 30
  const heights = tables.map((t) => 26 + t.fields.length * rowH)
  const rowsN = Math.ceil(tables.length / cols)
  const rowMax = Array.from({ length: rowsN }, (_, r) => Math.max(...heights.slice(r * cols, r * cols + cols)))
  const pos = tables.map((_, i) => ({ x: 10 + (i % cols) * (w + gapX), y: 10 + rowMax.slice(0, Math.floor(i / cols)).reduce((s, h) => s + h + gapY, 0) }))
  const W = cols * (w + gapX), H = rowMax.reduce((s, h) => s + h + gapY, 20)
  const idx = (n: string) => tables.findIndex((t) => t.name === n)
  return (
    <div className="overflow-x-auto"><svg role="img" aria-label="Entity relationship diagram" viewBox={`0 0 ${W} ${H}`} style={{ minWidth: Math.min(W, 640), width: '100%' }}>
      {rels.map((r, i) => { const a = idx(r.from), b = idx(r.to); if (a < 0 || b < 0) return null
        const A = { x: pos[a].x + w / 2, y: pos[a].y + heights[a] / 2 }, B = { x: pos[b].x + w / 2, y: pos[b].y + heights[b] / 2 }
        return <line key={i} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={BRAND} strokeOpacity={0.55} strokeWidth={1.5} /> })}
      {tables.map((t, i) => (<g key={t.name}>
        <rect x={pos[i].x} y={pos[i].y} width={w} height={heights[i]} rx={8} fill={BOX} stroke={LINE} />
        <rect x={pos[i].x} y={pos[i].y} width={w} height={22} rx={8} fill={BRAND} />
        <text x={pos[i].x + 8} y={pos[i].y + 15} fontSize="12" fontWeight="700" fill="#fff">{t.name}</text>
        {t.fields.map((f, j) => (<text key={f.name} x={pos[i].x + 8} y={pos[i].y + 36 + j * rowH} fontSize="10.5" fill={f.pk || f.fk ? BRAND : FG}>{f.pk ? 'PK ' : f.fk ? 'FK ' : ''}{f.name}<tspan fill={MUTED}> {f.type}</tspan></text>))}
      </g>))}
    </svg></div>
  )
}
