import { useMemo, useState, type CSSProperties } from 'react'
import { Monitor, Smartphone, Tablet } from 'lucide-react'
import { Badge, Btn, Card } from '../../components/common/ui'
import { buildErd } from './generate'
import { templateById } from './templates'
import type { Project } from './types'

const WIDTHS = { Desktop: '100%', Tablet: '768px', Mobile: '390px' } as const

// Clickable low-fidelity prototype generated from the template pages + entities (sample data, nothing is saved).
export default function UiPreview({ project }: { project: Project }) {
  const t = templateById(project.templateId)
  const { tables } = useMemo(() => buildErd(t, project), [t, project])
  const [page, setPage] = useState(t.pages[0])
  const [device, setDevice] = useState<keyof typeof WIDTHS>('Desktop')
  const [wire, setWire] = useState(true)
  const [primary, setPrimary] = useState('#7c5cff')
  const [radius, setRadius] = useState(10)
  const [form, setForm] = useState(false)
  const [saved, setSaved] = useState<string | null>(null)

  const entity = page === 'Dashboard' ? null : tables.find((x) => page.toLowerCase().includes(x.name.replace(/_/g, ' ').slice(0, 5)) || x.name.includes(page.toLowerCase().slice(0, 5))) ?? tables[0]
  const cols = entity?.fields.filter((f) => !f.fk && f.name !== 'created_at').slice(0, 4) ?? []
  const style = { '--pp': wire ? '#6b7280' : primary, '--pr': radius + 'px' } as CSSProperties
  const mobile = device === 'Mobile'

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-3 text-sm">
        <div className="flex gap-1">{(Object.keys(WIDTHS) as (keyof typeof WIDTHS)[]).map((d) => (
          <Btn key={d} variant={device === d ? 'primary' : 'ghost'} onClick={() => setDevice(d)}>{d === 'Desktop' ? <Monitor size={14} /> : d === 'Tablet' ? <Tablet size={14} /> : <Smartphone size={14} />}{d}</Btn>))}</div>
        <label className="flex items-center gap-1"><input type="checkbox" className="accent-brand" checked={wire} onChange={(e) => setWire(e.target.checked)} />Wireframe (grayscale)</label>
        <label className={`flex items-center gap-1 ${wire ? 'opacity-40' : ''}`}>Primary <input type="color" value={primary} disabled={wire} onChange={(e) => setPrimary(e.target.value)} aria-label="Primary colour" /></label>
        <label className="flex items-center gap-1">Radius <input type="range" min={0} max={20} value={radius} onChange={(e) => setRadius(+e.target.value)} className="accent-brand" aria-label="Corner radius" />{radius}px</label>
        <Badge tone="amber">Preview only - sample data</Badge>
      </Card>

      <div className="rounded-2xl border border-line bg-panel2 p-3">
        <div className="mx-auto overflow-hidden border border-line bg-white text-gray-800 shadow" style={{ ...style, maxWidth: WIDTHS[device], borderRadius: 'var(--pr)' }}>
          <div className="flex items-center justify-between border-b border-gray-200 px-3 py-2" style={{ background: wire ? '#f3f4f6' : 'var(--pp)', color: wire ? '#374151' : '#fff' }}>
            <b className="text-sm">{project.name}</b><span className="text-xs opacity-80">{t.roles[0]}</span>
          </div>
          <div className={mobile ? 'block' : 'flex'}>
            <nav className={`${mobile ? 'flex overflow-x-auto border-b' : 'w-40 shrink-0 border-r'} border-gray-200 bg-gray-50 p-2 text-sm`}>
              {t.pages.map((pg) => (
                <button key={pg} onClick={() => { setPage(pg); setForm(false); setSaved(null) }} className={`mb-1 mr-1 block whitespace-nowrap px-2 py-1.5 text-left ${page === pg ? 'font-semibold text-white' : 'text-gray-600 hover:bg-gray-200'}`}
                  style={{ borderRadius: 'var(--pr)', background: page === pg ? 'var(--pp)' : undefined }}>{pg}</button>))}
            </nav>
            <main className="min-w-0 flex-1 space-y-3 p-3">
              <h4 className="text-base font-bold">{page}</h4>
              {entity === null ? (
                <>
                  <div className={`grid gap-2 ${mobile ? 'grid-cols-2' : 'grid-cols-3'}`}>{tables.slice(0, 3).map((x, i) => (
                    <div key={x.name} className="border border-gray-200 p-2" style={{ borderRadius: 'var(--pr)' }}><div className="text-[10px] uppercase text-gray-500">{x.name.replace(/_/g, ' ')}</div><div className="text-lg font-bold" style={{ color: wire ? undefined : 'var(--pp)' }}>{(i + 1) * 12}</div></div>))}</div>
                  <div className="h-20 border border-dashed border-gray-300 p-2 text-xs text-gray-500" style={{ borderRadius: 'var(--pr)' }}>[ chart placeholder ]</div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between"><span className="text-xs text-gray-500">{entity.name} (sample rows)</span>
                    <button onClick={() => { setForm(!form); setSaved(null) }} className="px-3 py-1 text-xs font-medium text-white" style={{ background: 'var(--pp)', borderRadius: 'var(--pr)' }}>{form ? 'Cancel' : '+ Add'}</button></div>
                  {form ? (
                    <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); setSaved('Saved (preview only, nothing is stored)'); setForm(false) }}>
                      {cols.filter((c) => !c.pk).map((c) => (<label key={c.name} className="block text-xs">{c.name}
                        <input className="mt-0.5 w-full border border-gray-300 px-2 py-1 text-sm" style={{ borderRadius: 'var(--pr)' }} type={c.type === 'int' || c.type === 'decimal' ? 'number' : c.type === 'date' ? 'date' : 'text'} required /></label>))}
                      <button type="submit" className="px-3 py-1.5 text-sm font-medium text-white" style={{ background: 'var(--pp)', borderRadius: 'var(--pr)' }}>Save</button>
                    </form>
                  ) : (
                    <div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead><tr className="border-b border-gray-200 text-gray-500">{cols.map((c) => <th key={c.name} className="py-1 pr-3">{c.name}</th>)}</tr></thead>
                      <tbody>{[1, 2, 3].map((r) => <tr key={r} className="border-b border-gray-100">{cols.map((c) => <td key={c.name} className="py-1 pr-3">{c.pk ? r : c.type === 'int' || c.type === 'decimal' ? r * 10 : `${c.name} ${r}`}</td>)}</tr>)}</tbody></table></div>
                  )}
                  {saved && <p className="text-xs text-green-700">{saved}</p>}
                </>
              )}
            </main>
          </div>
        </div>
      </div>

      <Card className="space-y-2 text-sm">
        <h4 className="font-bold">Design system (tokens and reusable components)</h4>
        <p className="text-muted">Tokens: primary <code>{wire ? '#6b7280 (wireframe)' : primary}</code>, radius <code>{radius}px</code>, spacing scale 4/8/12/16/24, font sizes 12/14/16/20/24. Reusable components: Button, Input, Select, Badge, Card, Table, Modal, Toast, Sidebar, Topbar, Empty state.</p>
        <div className="flex flex-wrap items-center gap-2 text-gray-800" style={style}>
          <button className="px-3 py-1.5 text-sm text-white" style={{ background: 'var(--pp)', borderRadius: 'var(--pr)' }}>Button</button>
          <input placeholder="Input" className="border border-line bg-white px-2 py-1.5 text-sm" style={{ borderRadius: 'var(--pr)' }} />
          <span className="px-2 py-0.5 text-xs text-white" style={{ background: 'var(--pp)', borderRadius: 'var(--pr)' }}>Badge</span>
          <span className="border border-gray-300 bg-white px-3 py-1.5 text-sm" style={{ borderRadius: 'var(--pr)' }}>Card</span>
        </div>
      </Card>
    </div>
  )
}
