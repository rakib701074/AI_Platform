import { Link } from 'react-router-dom'
import { Award, CheckCircle2, Circle, GraduationCap, Mic, Rocket } from 'lucide-react'
import { Badge, Card, PageHeader, ProgressBar } from '../components/common/ui'
import { readiness } from '../features/mastery/readiness'
import { COVERAGE, TOPICS } from '../features/mastery/topics'
import { useLsSnapshot, useMastery } from '../features/mastery/useMastery'
import { useApp } from '../lib/AppState'

export default function MasteryHub() {
  const m = useMastery()
  const cmd = useLsSnapshot<Record<string, boolean>>('cmdDone', {})
  const prac = useLsSnapshot<Record<string, boolean>>('practiceDone', {})
  const { weakTopics } = useApp()
  const rows = TOPICS.map((t) => ({ t, r: readiness(t, m.get(t.id), cmd, prac) }))
  const ready = rows.filter((x) => x.r.ready).length
  const weak = Object.entries(weakTopics).filter(([, s]) => s < 6)

  return (
    <>
      <PageHeader title="Interview Mastery" icon={GraduationCap} subtitle="Theory, live demo, question bank, mock interview and project walkthroughs: explain WHY, HOW and WHEN, not definitions" />
      <div className="mb-4 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-3">
        <Card><div className="text-3xl font-extrabold grad-text">{ready}/{TOPICS.length}</div><p className="text-sm text-muted">topics Interview Ready</p></Card>
        <Link to="/interview-mastery/mock" className="rounded-2xl border border-line bg-panel p-5 transition hover:border-brand"><Mic className="mb-1 text-brand" /><b>Mock interview</b><p className="text-sm text-muted">One question at a time with a scored evaluation and follow-up.</p></Link>
        <Link to="/interview-mastery/projects" className="rounded-2xl border border-line bg-panel p-5 transition hover:border-brand"><Rocket className="mb-1 text-brand" /><b>Project interviews</b><p className="text-sm text-muted">Walkthrough scripts for the 8 real-world projects.</p></Link>
      </div>

      <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-muted">Topics with full content ({TOPICS.length})</h2>
      <div className="mb-6 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map(({ t, r }) => (
          <Card key={t.id} className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2"><div><h3 className="text-lg font-bold">{t.name}</h3><p className="text-xs text-muted">{t.tagline}</p></div>
              {r.ready ? <Badge tone="green"><Award size={11} className="mr-1" />Interview Ready</Badge> : <Badge tone="gray">{r.pct}%</Badge>}</div>
            <ProgressBar value={r.pct} />
            <ul className="space-y-1 text-xs">{r.criteria.map((c) => <li key={c.id} className="flex items-center gap-1.5">{c.done ? <CheckCircle2 size={13} className="text-emerald-500" /> : <Circle size={13} className="text-muted" />}<span className={c.done ? '' : 'text-muted'}>{c.label}</span></li>)}</ul>
            <p className="text-[11px] text-muted">{t.questions.length} questions across {new Set(t.questions.map((q) => q.level)).size} levels - practical check: {r.practicalMode}</p>
            <Link to={`/interview-mastery/${t.id}`} className="grad-bg mt-auto inline-flex justify-center rounded-lg px-3 py-2 text-sm font-medium text-white">{r.pct === 0 ? 'Start' : 'Continue'}</Link>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        <Card className="space-y-2"><h3 className="font-bold">Technology coverage</h3>
          <p className="text-xs text-muted">Full content exists only where marked Available. Planned topics have no content yet: nothing is placeholder-faked.</p>
          <div className="flex flex-wrap gap-1.5">{COVERAGE.map((c) => c.topicId
            ? <Link key={c.name} to={`/interview-mastery/${c.topicId}`}><Badge tone="green">{c.name} - Available</Badge></Link>
            : <Badge key={c.name} tone="gray">{c.name} - Planned</Badge>)}</div>
          <p className="text-xs text-muted">New technologies found by the Technology Radar get an interview topic only when one is written; the radar card shows a link when it exists.</p></Card>
        <Card className="space-y-2"><h3 className="font-bold">Weak topics (from your scored answers)</h3>
          {weak.length === 0 ? <p className="text-sm text-muted">None yet. Topics where your latest score is below 6/10 appear here.</p>
            : <ul className="space-y-1 text-sm">{weak.map(([k, s]) => <li key={k} className="flex justify-between rounded-lg bg-rose-500/10 px-3 py-1.5"><span>{k}</span><Badge tone="red">{s}/10</Badge></li>)}</ul>}
          <p className="text-xs text-muted">Scores come from a local rule-based checker, not an AI. The older <Link to="/interview" className="text-brand">Interview Preparation</Link> page still works.</p></Card>
      </div>
    </>
  )
}
