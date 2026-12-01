import { lazy, Suspense, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Hammer, Trash2 } from 'lucide-react'
import { Badge, Btn, Card, PageHeader, Spinner } from '../components/common/ui'
import { analyzeIdea } from '../features/builder/analyze'
import { overallProgress } from '../features/builder/LifecycleExplorer'
import { useProjects } from '../features/builder/ProjectsContext'
import { TEMPLATES, templateById } from '../features/builder/templates'

const LifecycleExplorer = lazy(() => import('../features/builder/LifecycleExplorer'))

const EXAMPLES = [
  'Mujhe restaurant management SaaS banana hai jisme billing, inventory, online ordering aur multiple branches hon.',
  'Create a School ERP with students, teachers, fees, attendance and exams.',
  'I want an online store with products, cart, payments and order tracking.',
]

export default function Build() {
  const [params] = useSearchParams()
  const [idea, setIdea] = useState(params.get('idea') ?? '')
  const [tpl, setTpl] = useState<string | null>(null)
  const { projects, create, remove } = useProjects()
  const navigate = useNavigate()
  const a = useMemo(() => (idea.trim() ? analyzeIdea(idea) : null), [idea])
  const chosen = tpl ?? a?.templateId ?? null

  const start = () => { if (!idea.trim() && !tpl) return; navigate(`/build/${create(idea || templateById(tpl!).desc, chosen ?? undefined)}`) }

  return (
    <>
      <PageHeader title="Build Any Software Project" icon={Hammer} subtitle="Idea likho (Hinglish ya English) - requirements se deployment tak step by step guide milega" />
      <Card className="mb-4 space-y-3">
        <label htmlFor="idea" className="text-sm font-semibold">Aapka project idea</label>
        <textarea id="idea" value={idea} onChange={(e) => { setIdea(e.target.value); setTpl(null) }} rows={3} placeholder="Mujhe restaurant management SaaS banana hai jisme billing, inventory, online ordering aur multiple branches hon."
          className="w-full rounded-xl border border-line bg-bg p-3 text-sm outline-none focus:border-brand" />
        <div className="flex flex-wrap gap-2">{EXAMPLES.map((e, i) => <Btn key={i} variant="ghost" onClick={() => { setIdea(e); setTpl(null) }}>Example {i + 1}</Btn>)}</div>
        {a && (
          <div className="rounded-xl border border-line bg-panel2 p-3 text-sm" aria-live="polite">
            <p className="mb-1 font-semibold">How I understood your idea <Badge tone="amber">rule-based, not AI</Badge></p>
            <p>Best matching template: <b>{templateById(chosen ?? a.templateId).name}</b> <Badge tone={a.confidence === 'high' ? 'green' : a.confidence === 'medium' ? 'blue' : 'amber'}>{a.confidence} confidence</Badge>
              {a.matched.length > 0 && <span className="text-muted"> (keywords: {a.matched.join(', ')})</span>}</p>
            {a.confidence === 'low' && <p className="text-amber-500">No keyword matched. Pick a template below or add words like "school", "shop", "restaurant", "app".</p>}
            <p>Features I picked up: {a.features.length ? a.features.map((f) => <Badge key={f} tone="purple">{f}</Badge>) : <span className="text-muted">none detected (list them after "jisme" / "with")</span>}</p>
            <p>Detected needs: {(Object.keys(a.flags) as (keyof typeof a.flags)[]).filter((k) => a.flags[k]).map((k) => <Badge key={k} tone="blue">{k} ({a.evidence[k].slice(0, 2).join(', ')})</Badge>)}
              {!Object.values(a.flags).some(Boolean) && <span className="text-muted">none</span>}</p>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Btn onClick={start} disabled={!idea.trim() && !tpl}><Hammer size={15} />Start project</Btn>
          <span className="text-xs text-muted">Next: client discovery questions, SRS, architecture, UI/UX and workspace. Everything is saved in this browser only.</span>
        </div>
      </Card>

      <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-muted">Project templates (guided workflows)</h2>
      <div className="mb-6 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {TEMPLATES.map((t) => (
          <button key={t.id} onClick={() => { setTpl(t.id); if (!idea.trim()) setIdea('') }} aria-pressed={chosen === t.id}
            className={`rounded-2xl border p-4 text-left transition ${chosen === t.id ? 'border-brand bg-brand/10' : 'border-line bg-panel hover:border-brand'}`}>
            <b>{t.name}</b><p className="mt-1 text-xs text-muted">{t.desc}</p>
            <p className="mt-2 text-[11px] text-muted">{t.modules.length} modules - {t.entities.length} tables - complexity {t.complexity}</p>
          </button>
        ))}
      </div>

      <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-muted">Your projects</h2>
      {projects.length === 0 ? <p className="mb-6 text-sm text-muted">No project yet. Write an idea above and press Start project.</p> : (
        <div className="mb-6 grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">{projects.map((p) => (
          <Card key={p.id} className="flex items-center justify-between gap-3">
            <div className="min-w-0"><Link to={`/build/${p.id}`} className="font-bold hover:text-brand">{p.name}</Link>
              <p className="truncate text-xs text-muted">{p.idea}</p>
              <p className="text-xs text-muted">Lifecycle progress: {overallProgress(p.stageChecks)}% - {Object.keys(p.answers).length} discovery answers</p></div>
            <Btn variant="danger" onClick={() => { if (confirm(`Delete "${p.name}" from this browser?`)) remove(p.id) }}><Trash2 size={14} />Delete</Btn>
          </Card>))}</div>
      )}

      <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-muted">Idea to Production lifecycle (17 stages)</h2>
      <Suspense fallback={<Spinner label="Loading lifecycle…" />}><LifecycleExplorer /></Suspense>
    </>
  )
}
