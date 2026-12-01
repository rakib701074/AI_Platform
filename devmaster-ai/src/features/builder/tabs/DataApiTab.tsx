import { useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import { Badge, Btn, Card, CodeBlock } from '../../../components/common/ui'
import { ErdDiagram } from '../diagrams'
import { buildApi, buildErd, ddl, mermaidErd, openApiYaml } from '../generate'
import { handleMock, seedMockDb, type MockDb } from '../mockApi'
import { templateById } from '../templates'
import type { Project } from '../types'

export default function DataApiTab({ p }: { p: Project }) {
  const t = templateById(p.templateId)
  const { tables, rels } = useMemo(() => buildErd(t, p), [t, p])
  const eps = useMemo(() => buildApi(t), [t])
  const [db, setDb] = useState<MockDb>(() => seedMockDb(tables))
  const [ei, setEi] = useState(0)
  const [idv, setIdv] = useState('1')
  const [body, setBody] = useState('{ "name": "Example" }')
  const [token, setToken] = useState<string | null>(null)
  const [out, setOut] = useState<{ status: number; body: unknown; req: string } | null>(null)
  const ep = eps[ei]
  const path = ep.path.replace('{id}', idv || '1')

  const send = () => {
    const r = handleMock(db, ep.method, path, body, ep.auth || token ? token : null)
    setDb(r.db)
    setOut({ status: r.res.status, body: r.res.body, req: `${ep.method} ${path}` })
    if (path === '/api/v1/auth/login' && r.res.status === 200) setToken((r.res.body as { token: string }).token)
    if (path === '/api/v1/auth/logout' && r.res.status === 204) setToken(null)
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-2"><h3 className="font-bold">Database design (ERD)</h3><p className="text-xs text-muted">Generated from the template{p.flags.multiTenant ? ' with tenant_id added because multi-tenancy was detected' : ''}. No real database is created by this app.</p>
        <ErdDiagram tables={tables} rels={rels} />
        <div className="flex flex-wrap gap-1 text-xs">{rels.map((r) => <Badge key={r.label} tone="blue">{r.label}</Badge>)}</div></Card>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        <Card className="space-y-2"><h3 className="font-bold">MySQL DDL (copy)</h3><div className="max-h-80 overflow-y-auto"><CodeBlock code={ddl(tables)} lang="sql" /></div></Card>
        <Card className="space-y-2"><h3 className="font-bold">Mermaid ERD source (copy)</h3><div className="max-h-80 overflow-y-auto"><CodeBlock code={mermaidErd(tables, rels)} lang="mermaid" /></div></Card>
      </div>
      <Card className="space-y-2"><h3 className="font-bold">API specification</h3>
        <div className="max-h-72 overflow-auto"><table className="w-full text-left text-xs"><thead><tr className="text-muted"><th className="pb-1">Method</th><th className="pb-1">Path</th><th className="pb-1">Summary</th><th className="pb-1">Auth</th></tr></thead>
          <tbody>{eps.map((e, i) => <tr key={i} className="border-t border-line"><td className="py-1 pr-2 font-mono">{e.method}</td><td className="pr-2 font-mono">{e.path}</td><td className="pr-2">{e.summary}</td><td>{e.auth ? 'Bearer' : 'public'}</td></tr>)}</tbody></table></div>
        <details><summary className="cursor-pointer text-sm text-brand">OpenAPI 3 YAML (copy)</summary><CodeBlock code={openApiYaml(p.name, eps)} lang="yaml" /></details></Card>

      <Card className="space-y-3"><div className="flex items-center gap-2"><h3 className="font-bold">API tester</h3><Badge tone="amber">MOCK - in-browser, fictional rows</Badge></div>
        <p className="text-xs text-muted">Requests go to an in-memory mock built from your tables. No network call is made, so this does not prove your real backend works. Log in first to get a demo token.</p>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <select value={ei} onChange={(e) => setEi(+e.target.value)} aria-label="Endpoint" className="max-w-full rounded-lg border border-line bg-panel px-2 py-2">{eps.map((e, i) => <option key={i} value={i}>{e.method} {e.path}</option>)}</select>
          {ep.path.includes('{id}') && <label className="flex items-center gap-1">id <input value={idv} onChange={(e) => setIdv(e.target.value.replace(/\D/g, ''))} className="w-14 rounded border border-line bg-bg px-2 py-1" aria-label="Record id" /></label>}
          <Badge tone={token ? 'green' : 'gray'}>{token ? 'Token set' : 'No token'}</Badge>
        </div>
        {(ep.method === 'POST' || ep.method === 'PATCH') && <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} aria-label="Request body" spellCheck={false} className="w-full rounded-lg border border-line bg-[#0b1026] p-2 font-mono text-xs text-slate-200" />}
        <div className="flex gap-2"><Btn onClick={send}><Play size={14} />Send request</Btn><Btn variant="ghost" onClick={() => { setDb(seedMockDb(tables)); setOut(null); setToken(null) }}>Reset mock data</Btn></div>
        {out && <div><p className="text-sm"><b>{out.req}</b> → <Badge tone={out.status < 300 ? 'green' : out.status < 500 ? 'amber' : 'red'}>{out.status}</Badge></p><CodeBlock code={out.body === null ? '(no content)' : JSON.stringify(out.body, null, 2)} lang="json" /></div>}
      </Card>
    </div>
  )
}
