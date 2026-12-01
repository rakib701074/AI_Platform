import { useState } from 'react'
import { ArrowRight, Eye, Table2, Terminal } from 'lucide-react'
import { Badge, Card, Empty } from '../../components/common/ui'
import { initialDB } from '../database-lab/engine'
import type { Scene } from './courseTypes'
import LessonVisual, { type VisualFocus } from './LessonVisual'
import { usePreviewBus } from './previewBus'

const VIEWS = ['Visual', 'Output', 'Data'] as const
type View = (typeof VIEWS)[number]

function OutputView() {
  const bus = usePreviewBus()
  const entries = bus?.entries ?? []
  if (entries.length === 0) return <Empty icon={Terminal} title="No real output yet" hint="Open Live Demo and press Run on a step. Its real output appears here and stays visible. Terminal-only steps are never executed by this app." />
  return (
    <div className="space-y-3">
      {entries.map((e) => (
        <Card key={e.id} className="space-y-2 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm"><b className="min-w-0 truncate">{e.title}</b>
            <span className="flex items-center gap-1"><Badge tone={e.ok ? 'green' : 'red'}>{e.ok ? 'REAL output' : 'REAL error'}</Badge><Badge>{e.kind}</Badge><span className="text-[10px] text-muted">{new Date(e.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span></span></div>
          <pre className="[overflow-wrap:anywhere] whitespace-pre-wrap rounded-lg bg-[#0b1026] p-2 font-mono text-xs text-slate-200">{e.lines.join('\n') || '(no output)'}</pre>
        </Card>
      ))}
    </div>
  )
}

// Tables and relationships of the fictional demo database that the SQL steps run against.
function DataView() {
  const db = initialDB()
  const bus = usePreviewBus()
  const lastSql = bus?.entries.find((e) => e.kind === 'sql')
  const rels = Object.entries(db).flatMap(([t, tb]) => tb.columns.filter((c) => c.fk).map((c) => ({ from: `${t}.${c.name}`, to: c.fk! })))
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted">Fictional in-browser demo database (not a real MySQL server). Every SQL step starts from this data.</p>
      {Object.entries(db).map(([name, t]) => (
        <Card key={name} className="overflow-x-auto p-3">
          <h4 className="mb-1 font-mono text-sm font-bold">{name}</h4>
          <table className="w-full text-left text-xs"><thead><tr>{t.columns.map((c) => <th key={c.name} className="whitespace-nowrap pr-3">{c.name}{c.pk && <span className="ml-1 rounded bg-amber-500/20 px-1 text-[9px] text-amber-500">PK</span>}{c.fk && <span className="ml-1 rounded bg-brand2/20 px-1 text-[9px] text-brand2">FK</span>}</th>)}</tr></thead>
            <tbody>{t.rows.map((r, i) => <tr key={i} className="border-t border-line">{t.columns.map((c) => <td key={c.name} className="whitespace-nowrap py-0.5 pr-3">{String(r[c.name])}</td>)}</tr>)}</tbody></table>
        </Card>
      ))}
      <div className="flex flex-wrap gap-2 text-xs">{rels.map((r) => <span key={r.from} className="flex items-center gap-1 rounded-lg bg-panel2 px-2 py-1 font-mono">{r.from}<ArrowRight size={11} />{r.to}</span>)}</div>
      {lastSql && <Card className="space-y-1 p-3"><div className="flex items-center gap-2 text-sm"><b>Last query result</b><Badge tone={lastSql.ok ? 'green' : 'red'}>REAL output</Badge></div><pre className="whitespace-pre-wrap rounded-lg bg-[#0b1026] p-2 font-mono text-xs text-slate-200">{lastSql.lines.join('\n')}</pre></Card>}
    </div>
  )
}

/**
 * The persistent right-hand panel. It lives outside the Theory / Live Demo tab content, so switching tabs never resets it.
 * Visual = 3D + synced 2D diagram + "how it works" (reuses LessonVisual). Output = real execution results from the demo.
 */
export default function LivePreview({ scene, focus, onNodeChange, showData }: { scene: Scene; focus?: VisualFocus; onNodeChange?: (n: number) => void; showData?: boolean }) {
  const [view, setView] = useState<View>('Visual')
  const bus = usePreviewBus()
  const views = VIEWS.filter((v) => v !== 'Data' || showData)
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted"><Eye size={15} />Live preview</h2>
        <div className="flex gap-1 rounded-xl bg-panel2 p-1" role="tablist" aria-label="Preview view">
          {views.map((v) => (
            <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${view === v ? 'grad-bg text-white' : 'text-muted hover:text-fg'}`}>
              {v === 'Data' ? <Table2 size={12} /> : v === 'Output' ? <Terminal size={12} /> : <Eye size={12} />}{v}{v === 'Output' && (bus?.entries.length ?? 0) > 0 ? ` (${bus!.entries.length})` : ''}</button>))}
        </div>
      </div>
      {/* All views stay mounted so the 3D scene keeps its state while you look at the output. */}
      <div className={view === 'Visual' ? '' : 'hidden'}><LessonVisual scene={scene} focus={focus} onNodeChange={onNodeChange} /></div>
      <div className={view === 'Output' ? '' : 'hidden'}><OutputView /></div>
      {showData && <div className={view === 'Data' ? '' : 'hidden'}><DataView /></div>}
    </div>
  )
}
