import { Link } from 'react-router-dom'
import { CheckCircle2, Circle, Clock, Play, Rocket } from 'lucide-react'
import { COURSES } from '../features/learning/courses'
import { useResumeTarget } from '../features/learning/useResume'
import { Badge, Card, PageHeader, ProgressBar } from '../components/common/ui'
import { useApp } from '../lib/AppState'

export default function Learn() {
  const { completed } = useApp()
  const { target, label } = useResumeTarget()
  return (
    <>
      <PageHeader title="Start Learning" icon={Rocket} subtitle="Course → Module → Lesson. Har lesson mein explanation, commands, 3D, diagram aur practice ek hi screen par." />
      <Card className="mb-6 flex flex-wrap items-center justify-between gap-3 border-brand/40">
        <div><p className="text-xs font-bold uppercase text-muted">{label === 'Start Learning' ? 'Begin here' : 'Continue where you left off'}</p>
          <p className="text-lg font-bold">{target.title}</p><p className="text-sm text-muted">{target.summary}</p></div>
        <Link to={`/learn/${target.id}`} className="grad-bg inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold text-white glow"><Play size={16} />{label}</Link>
      </Card>
      {COURSES.map((c) => {
        const lessons = c.modules.flatMap((m) => m.lessons)
        const done = lessons.filter((l) => completed.includes(l.id)).length
        return (
          <section key={c.id} className="space-y-4">
            <div><h2 className="text-xl font-bold">{c.title}</h2><p className="text-sm text-muted">{c.desc}</p>
              <div className="mt-2 flex items-center gap-3"><ProgressBar value={(done / lessons.length) * 100} className="max-w-xs" /><span className="text-xs text-muted">{done}/{lessons.length} lessons complete</span></div></div>
            {c.modules.map((m) => (
              <Card key={m.id}>
                <h3 className="font-bold">{m.title}</h3><p className="mb-3 text-xs text-muted">{m.desc}</p>
                <ul className="space-y-2">{m.lessons.map((l) => (
                  <li key={l.id}>
                    <Link to={`/learn/${l.id}`} className="flex items-center gap-3 rounded-xl border border-line bg-bg p-3 transition hover:border-brand">
                      {completed.includes(l.id) ? <CheckCircle2 className="shrink-0 text-emerald-500" size={20} /> : <Circle className="shrink-0 text-muted" size={20} />}
                      <div className="min-w-0 flex-1"><p className="font-semibold">{l.title}</p><p className="truncate text-xs text-muted">{l.summary}</p></div>
                      {l.id === target.id && <Badge tone="purple">Up next</Badge>}
                      <span className="flex shrink-0 items-center gap-1 text-xs text-muted"><Clock size={12} />{l.minutes} min</span>
                    </Link>
                  </li>))}</ul>
              </Card>
            ))}
            <Card><h3 className="mb-2 font-bold">Planned modules</h3><div className="flex flex-wrap gap-1">{c.planned.map((p) => <Badge key={p}>{p} - planned</Badge>)}</div></Card>
          </section>
        )
      })}
    </>
  )
}
