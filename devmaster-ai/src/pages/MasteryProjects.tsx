import { Link, Navigate, useParams } from 'react-router-dom'
import { AlertTriangle, Rocket } from 'lucide-react'
import { Accordion, Badge, Card, CodeBlock, CopyBtn, PageHeader } from '../components/common/ui'
import { PROJECTS } from '../data/projects'
import { buildKit } from '../features/mastery/projectInterview'

export function MasteryProjectList() {
  return (
    <>
      <PageHeader title="Project Interviews" icon={Rocket} subtitle="Architecture, database, security, testing and deployment talking points plus a walkthrough script for each project" />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PROJECTS.map((p) => (
          <Link key={p.id} to={`/interview-mastery/projects/${p.id}`} className="rounded-2xl border border-line bg-panel p-5 transition hover:border-brand">
            <b>{p.name}</b><p className="mt-1 text-sm text-muted">{p.desc}</p><div className="mt-2 flex flex-wrap gap-1">{p.stack.map((s) => <Badge key={s} tone="blue">{s}</Badge>)}</div>
          </Link>
        ))}
      </div>
    </>
  )
}

export default function MasteryProject() {
  const { projectId } = useParams()
  const kit = buildKit(projectId ?? '')
  if (!kit) return <Navigate to="/interview-mastery/projects" replace />
  return (
    <>
      <p className="mb-2 text-xs text-muted"><Link to="/interview-mastery" className="hover:text-brand">Interview Mastery</Link> › <Link to="/interview-mastery/projects" className="hover:text-brand">Projects</Link> › <b className="text-fg">{kit.project.name}</b></p>
      <PageHeader title={kit.project.name} icon={Rocket} subtitle={`${kit.project.desc} (talking points generated from the ${kit.templateName} template)`} />
      <Card className="mb-4 flex gap-2 text-sm text-amber-500"><AlertTriangle size={18} className="shrink-0" /><p>These are templates and typical decisions for this kind of project. They are not your experience. Say only what you actually built, ran and learned. If you did not build it, call it a learning project.</p></Card>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-3">
        <div className="space-y-2 xl:col-span-2">{kit.sections.map((s, i) => (
          <Accordion key={s.title} title={s.title} defaultOpen={i < 2}><ul className="list-disc space-y-1 pl-5 text-sm">{s.points.map((p) => <li key={p}>{p}</li>)}</ul></Accordion>))}
          <Accordion title="Database schema (generated MySQL DDL)"><CodeBlock code={kit.erdSql} lang="sql" /></Accordion></div>
        <Card className="space-y-2 xl:sticky xl:top-2 xl:self-start"><div className="flex items-center justify-between"><h3 className="font-bold">Walkthrough script</h3><CopyBtn text={kit.script} /></div>
          <pre className="whitespace-pre-wrap text-xs leading-relaxed [overflow-wrap:anywhere]">{kit.script}</pre></Card>
      </div>
    </>
  )
}
