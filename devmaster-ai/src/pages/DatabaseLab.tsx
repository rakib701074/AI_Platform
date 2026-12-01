import { useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { sql } from '@codemirror/lang-sql'
import { oneDark } from '@codemirror/theme-one-dark'
import { ArrowRight, Database, Play, RotateCcw } from 'lucide-react'
import { EXAMPLES, initialDB, runSQL, type QueryResult } from '../features/database-lab/engine'
import { Badge, Btn, Card, DemoBadge, PageHeader } from '../components/common/ui'
import { useApp } from '../lib/AppState'

export default function DatabaseLab() {
  const { theme, log } = useApp()
  const [db, setDb] = useState(initialDB)
  const [query, setQuery] = useState(EXAMPLES[2].sql)
  const [res, setRes] = useState<QueryResult | null>(null)
  const fks = Object.entries(db).flatMap(([t, tb]) => tb.columns.filter((c) => c.fk).map((c) => ({ from: `${t}.${c.name}`, to: c.fk! })))

  const run = () => {
    const r = runSQL(query, db)
    setRes(r)
    if (r.db) setDb(r.db)
    if (!r.error) log(`Ran SQL: ${query.trim().split(/\s+/)[0].toUpperCase()}`)
  }

  return (
    <>
      <PageHeader title="MySQL Database Lab" icon={Database} subtitle="Practise SQL on fictional in-browser data - no real database is ever touched" actions={<DemoBadge />} />
      <div className="mb-4 grid gap-4 lg:grid-cols-3">
        {Object.entries(db).map(([name, t]) => (
          <Card key={name} className="overflow-x-auto p-4">
            <h3 className="mb-2 font-mono text-sm font-bold">{name} <span className="font-sans text-xs font-normal text-muted">({t.rows.length} rows)</span></h3>
            <table className="w-full text-left text-xs">
              <thead><tr>{t.columns.map((c) => (
                <th key={c.name} className="whitespace-nowrap pb-1 pr-3 font-semibold">{c.name}
                  {c.pk && <span className="ml-1 rounded bg-amber-500/20 px-1 text-[9px] text-amber-500">PK</span>}
                  {c.fk && <span className="ml-1 rounded bg-brand2/20 px-1 text-[9px] text-brand2">FK</span>}
                  <div className="font-normal text-muted">{c.type}</div></th>))}</tr></thead>
              <tbody>{t.rows.map((r, i) => <tr key={i} className="border-t border-line">{t.columns.map((c) => <td key={c.name} className="whitespace-nowrap py-1 pr-3">{String(r[c.name] ?? 'NULL')}</td>)}</tr>)}</tbody>
            </table>
          </Card>
        ))}
      </div>
      <Card className="mb-4 flex flex-wrap items-center gap-3 text-sm">
        <b>Relationships:</b>
        {fks.map((f) => <span key={f.from} className="flex items-center gap-1 rounded-lg bg-panel2 px-2 py-1 font-mono text-xs">{f.from}<ArrowRight size={12} />{f.to}<Badge tone="blue">many-to-one</Badge></span>)}
      </Card>

      <div className="mb-2 flex flex-wrap items-center gap-2">
        {EXAMPLES.map((e) => <Btn key={e.label} variant="ghost" onClick={() => { setQuery(e.sql); setRes(null) }}>{e.label}</Btn>)}
      </div>
      <div className="overflow-hidden rounded-xl border border-line">
        <CodeMirror value={query} height="150px" theme={theme === 'dark' ? oneDark : 'light'} extensions={[sql()]} onChange={setQuery} />
      </div>
      <div className="my-3 flex gap-2">
        <Btn onClick={run}><Play size={14} />Run query</Btn>
        <Btn variant="ghost" onClick={() => { setDb(initialDB()); setRes(null) }}><RotateCcw size={14} />Reset sample data</Btn>
      </div>
      {res && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="overflow-x-auto lg:col-span-2">
            {res.error ? <p className="text-sm text-rose-500">Error: {res.error}</p> : (
              <>
                <p className="mb-2 text-sm text-emerald-500">{res.message}</p>
                {res.columns.length > 0 && (
                  <table className="w-full text-left text-sm">
                    <thead><tr>{res.columns.map((c) => <th key={c} className="border-b border-line pb-1 pr-4">{c}</th>)}</tr></thead>
                    <tbody>{res.rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} className="py-1 pr-4">{String(v ?? 'NULL')}</td>)}</tr>)}</tbody>
                  </table>
                )}
              </>
            )}
          </Card>
          <Card>
            <h3 className="mb-2 font-bold">Query explanation</h3>
            {res.explain.length === 0 ? <p className="text-sm text-muted">Fix the error to see a step-by-step explanation.</p> : (
              <ol className="list-decimal space-y-1 pl-4 text-sm">{res.explain.map((e, i) => <li key={i}>{e}</li>)}</ol>
            )}
          </Card>
        </div>
      )}
    </>
  )
}
