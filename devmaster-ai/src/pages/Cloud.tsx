import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Cloud as CloudIcon, ExternalLink } from 'lucide-react'
import { Badge, Card, PageHeader } from '../components/common/ui'
import { PROVIDERS, STATUS_LABEL, freshness, getProvider, type Category } from '../features/cloud/providers'

const diffTone = { Beginner: 'green', Intermediate: 'amber', Advanced: 'red' } as const

// Neutral monogram. Official logos are not bundled (licensing not reviewed) and this is not a provider logo.
function Monogram({ name }: { name: string }) {
  return (
    <div title="Neutral placeholder mark, not the provider's official logo" aria-hidden
      className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-dashed border-line bg-panel2 text-lg font-bold text-muted">
      {name.replace(/^Microsoft /, '').slice(0, 2)}
    </div>
  )
}

const Disclaimer = () => (
  <p className="mb-4 rounded-lg border border-line bg-panel2 p-3 text-xs text-muted">
    Provider information here is <b>not yet verified</b> against official sources, and no provider account is connected. Logos are neutral placeholders.
    Nothing here implies a partnership with or endorsement by any provider. Always confirm current steps, limits and prices in the official documentation.
  </p>
)

export default function Cloud() {
  const [cat, setCat] = useState<Category | 'All'>('All')
  const cats = ['All', ...Array.from(new Set(PROVIDERS.map((p) => p.category)))] as (Category | 'All')[]
  const list = PROVIDERS.filter((p) => cat === 'All' || p.category === cat)
  return (
    <>
      <PageHeader title="Cloud & Hosting Academy" icon={CloudIcon} subtitle={`${PROVIDERS.length} providers - choose one to open its learning path`} />
      <Disclaimer />
      <div className="mb-4 flex flex-wrap gap-1" role="group" aria-label="Filter by category">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${cat === c ? 'grad-bg text-white' : 'border border-line bg-panel2'}`}>{c}</button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((p) => {
          const f = freshness(p)
          return (
            <Link key={p.id} to={`/cloud/${p.id}`} className="block">
              <Card className="h-full transition hover:border-brand">
                <div className="flex items-center gap-3">
                  <Monogram name={p.name} />
                  <div className="min-w-0"><h3 className="font-bold">{p.name}</h3><p className="text-xs text-muted">{p.category}</p></div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  <Badge tone={diffTone[p.difficulty]}>{p.difficulty}</Badge>
                  <Badge tone={f.tone}>{f.label}</Badge>
                  <Badge tone={p.workflows.length ? 'amber' : 'gray'}>{p.workflows.length ? `${p.workflows.length} workflow ${STATUS_LABEL[p.workflows[0].status]}` : 'Workflows PLANNED'}</Badge>
                </div>
                <p className="mt-3 text-xs text-muted">
                  {p.services.length ? `${p.services.slice(0, 5).join(', ')}${p.services.length > 5 ? ` +${p.services.length - 5} more` : ''}` : 'Service catalog not yet added'}
                </p>
              </Card>
            </Link>
          )
        })}
      </div>
    </>
  )
}

export function CloudProvider() {
  const { providerId } = useParams()
  const p = getProvider(providerId)
  if (!p) return <Card>Provider not found. <Link className="text-brand" to="/cloud">Back to providers</Link></Card>
  const f = freshness(p)
  return (
    <>
      <Link to="/cloud" className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-fg"><ArrowLeft size={14} /> All providers</Link>
      <PageHeader title={p.name} icon={CloudIcon} subtitle={`${p.category} - ${p.difficulty}`} />
      <Disclaimer />
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <Badge tone={f.tone}>{f.label}</Badge>
        <a href={p.docsUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-brand">Official documentation <ExternalLink size={13} /></a>
      </div>
      <h3 className="mb-2 font-bold">Services</h3>
      {p.services.length ? (
        <>
          {!p.serviceListVerified && <p className="mb-2 text-xs text-amber-500">This list comes from the course plan and has not been checked against {p.name}'s documentation yet.</p>}
          <div className="mb-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {p.services.map((s) => <Card key={s}><span className="font-medium">{s}</span><div className="mt-1"><Badge>Lesson PLANNED</Badge></div></Card>)}
          </div>
        </>
      ) : <Card className="mb-6 text-sm text-muted">Service catalog for {p.name} has not been added yet. Only verified services will be listed.</Card>}
      <h3 className="mb-2 font-bold">Learning workflows</h3>
      {p.workflows.length ? p.workflows.map((w) => (
        w.to ? (
          <Link key={w.title} to={w.to} className="block"><Card className="mb-2 flex items-center justify-between transition hover:border-brand"><span>{w.title}</span><Badge tone="amber">{STATUS_LABEL[w.status]}</Badge></Card></Link>
        ) : <Card key={w.title} className="mb-2 flex items-center justify-between"><span>{w.title}</span><Badge tone="gray">{STATUS_LABEL[w.status]}</Badge></Card>
      )) : <Card className="text-sm text-muted">No workflows yet.</Card>}
    </>
  )
}
