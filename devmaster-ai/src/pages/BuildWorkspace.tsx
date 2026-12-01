import { lazy, Suspense, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Hammer } from 'lucide-react'
import { Badge, Card, ProgressBar, Spinner, Tabs } from '../components/common/ui'
import { overallProgress } from '../features/builder/LifecycleExplorer'
import { slices } from '../features/builder/codegen'
import { activeArch, ARCHS } from '../features/builder/generate'
import { useProjects } from '../features/builder/ProjectsContext'
import ArchitectureTab from '../features/builder/tabs/ArchitectureTab'
import DataApiTab from '../features/builder/tabs/DataApiTab'
import DiscoveryTab, { questionsFor } from '../features/builder/tabs/DiscoveryTab'
import RequirementsTab from '../features/builder/tabs/RequirementsTab'
import TasksTab, { sliceVerified } from '../features/builder/tabs/TasksTab'
import { templateById } from '../features/builder/templates'
import UiPreview from '../features/builder/UiPreview'

const LifecycleExplorer = lazy(() => import('../features/builder/LifecycleExplorer'))
const WorkspaceTab = lazy(() => import('../features/builder/tabs/WorkspaceTab'))

const TABS = ['Overview', 'Discovery', 'Requirements', 'Architecture', 'Database & API', 'UI/UX', 'Lifecycle', 'Workspace', 'Tasks & Issues'] as const
type Tab = (typeof TABS)[number]

export default function BuildWorkspace() {
  const { id } = useParams()
  const { projects, update } = useProjects()
  const p = projects.find((x) => x.id === id)
  const [tab, setTab] = useState<Tab>('Overview')
  if (!p) return <Navigate to="/build" replace />
  const up = (patch: Parameters<typeof update>[1]) => update(p.id, patch)
  const t = templateById(p.templateId)
  const qs = questionsFor(p)
  const answered = qs.filter((q) => p.answers[q.id]).length
  const sl = slices(p)
  const verified = sl.filter((s) => sliceVerified(p, s)).length
  const life = overallProgress(p.stageChecks)
  const next = answered < qs.length ? { label: 'Answer the remaining discovery questions', tab: 'Discovery' as Tab }
    : life < 20 ? { label: 'Review the SRS and tick the Requirements/Scope checklist in Lifecycle', tab: 'Requirements' as Tab }
    : verified < sl.length ? { label: `Build and verify: ${sl.find((s) => !sliceVerified(p, s))!.title}`, tab: 'Tasks & Issues' as Tab }
    : { label: 'Run the Testing, Security and Deployment checklists', tab: 'Lifecycle' as Tab }

  return (
    <>
      <div className="mb-4 space-y-1">
        <p className="text-xs text-muted"><Link to="/build" className="hover:text-brand">Build Any Software Project</Link> › <b className="text-fg">{p.name}</b></p>
        <div className="flex flex-wrap items-center gap-3"><Hammer className="text-brand" size={22} />
          <input value={p.name} onChange={(e) => up({ name: e.target.value.slice(0, 60) })} aria-label="Project name" className="min-w-0 flex-1 rounded-lg bg-transparent text-2xl font-bold outline-none focus:ring-1 focus:ring-brand" />
          <Badge tone="purple">{t.name}</Badge><Badge tone="blue">{ARCHS[activeArch(p)].name}</Badge></div>
        <p className="text-sm text-muted">{p.idea}</p>
      </div>
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'Overview' && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
          <Card className="space-y-3"><h3 className="font-bold">Project progress</h3>
            {[['Discovery answered', answered, qs.length], ['Lifecycle checklist', life, 100], ['Slices verified', verified, sl.length]].map(([l, v, m]) => (
              <div key={l as string}><div className="mb-1 flex justify-between text-sm"><span>{l}</span><span className="text-muted">{v}{m === 100 ? '%' : `/${m}`}</span></div><ProgressBar value={((v as number) / (m as number)) * 100} /></div>))}
            <p className="text-sm">Open issues: <b>{p.issues.filter((i) => i.status === 'open').length}</b></p></Card>
          <Card className="space-y-2 text-sm"><h3 className="font-bold">Next recommended step</h3><p>{next.label}</p><button onClick={() => setTab(next.tab)} className="grad-bg rounded-lg px-3 py-2 font-medium text-white">Go to {next.tab}</button>
            <h3 className="pt-3 font-bold">What was detected from your idea</h3>
            <div className="flex flex-wrap gap-1">{(Object.keys(p.flags) as (keyof typeof p.flags)[]).filter((k) => p.flags[k]).map((k) => <Badge key={k} tone="blue">{k}</Badge>)}{!Object.values(p.flags).some(Boolean) && <span className="text-muted">no special needs detected</span>}</div>
            <div className="flex flex-wrap gap-1">{p.customFeatures.map((f) => <Badge key={f} tone="purple">{f}</Badge>)}</div>
            <p className="text-xs text-muted">Rule-based detection (keywords), not an AI model. Edit scope in the SRS with the client.</p></Card>
          <Card className="space-y-2 text-sm md:col-span-2"><h3 className="font-bold">Honest status of this workspace</h3>
            <ul className="list-disc pl-5 text-muted"><li><Badge tone="green">WORKING</Badge> Discovery, SRS, architecture, ERD, API spec, estimates, tasks, checklists (saved in this browser).</li>
              <li><Badge tone="amber">MOCK / TEMPLATE</Badge> API tester uses an in-browser mock; generated code is template text you copy.</li>
              <li><Badge tone="gray">PLANNED</Badge> Real AI assistant (needs a secure backend), running code in a sandbox, one-click deployment (always with human approval), GitHub integration.</li></ul></Card>
        </div>)}
      {tab === 'Discovery' && <DiscoveryTab p={p} update={up} />}
      {tab === 'Requirements' && <RequirementsTab p={p} />}
      {tab === 'Architecture' && <ArchitectureTab p={p} update={up} />}
      {tab === 'Database & API' && <DataApiTab p={p} />}
      {tab === 'UI/UX' && <UiPreview project={p} />}
      {tab === 'Lifecycle' && <Suspense fallback={<Spinner />}><LifecycleExplorer checks={p.stageChecks} onToggle={(sid, i, v) => update(p.id, (cur) => { const len = 8; const arr = [...(cur.stageChecks[sid] ?? Array(len).fill(false))]; arr[i] = v; return { stageChecks: { ...cur.stageChecks, [sid]: arr } } })} /></Suspense>}
      {tab === 'Workspace' && <Suspense fallback={<Spinner />}><WorkspaceTab p={p} update={up} /></Suspense>}
      {tab === 'Tasks & Issues' && <TasksTab p={p} update={up} />}
    </>
  )
}
