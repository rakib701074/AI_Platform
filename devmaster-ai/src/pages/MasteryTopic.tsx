import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Award, CheckCircle2, Circle } from 'lucide-react'
import { Accordion, Badge, Btn, PageHeader, ProgressBar } from '../components/common/ui'
import DemoBody from '../features/learning/DemoBody'
import LearningWorkspace from '../features/learning/LearningWorkspace'
import TheoryBody from '../features/learning/TheoryBody'
import { evaluateAnswer } from '../features/mastery/evaluate'
import { readiness, TEACHBACK_PASS } from '../features/mastery/readiness'
import { topicById } from '../features/mastery/topics'
import { useLsSnapshot, useMastery } from '../features/mastery/useMastery'
import { LEVELS, type Evaluation, type Level, type Question, type TopicDef } from '../features/mastery/types'
import { useApp } from '../lib/AppState'

export function EvalView({ ev, ideal }: { ev: Evaluation; ideal?: string }) {
  return (
    <div className="space-y-3 text-sm" aria-live="polite">
      <div className="flex flex-wrap items-center gap-3"><span className="grad-text text-4xl font-extrabold">{ev.score}/10</span>
        <div className="flex flex-wrap gap-1"><Badge tone="blue">Technical accuracy {ev.accuracy}/10</Badge><Badge tone="purple">Clarity {ev.clarity}/10</Badge><Badge tone="green">Practical understanding {ev.practical}/10</Badge></div></div>
      {ev.hit.length > 0 && <div><b>Covered:</b> <span className="inline-flex flex-wrap gap-1">{ev.hit.map((h) => <Badge key={h.label} tone="green">{h.label}</Badge>)}</span></div>}
      {ev.missed.length > 0 && <div><b>Missing points:</b><ul className="mt-1 space-y-1">{ev.missed.map((m) => <li key={m.label} className="rounded-lg bg-rose-500/10 p-2"><b>{m.label}</b><p className="text-muted">{m.explain}</p></li>)}</ul></div>}
      {ev.notes.map((n) => <p key={n} className="text-xs text-muted">{n}</p>)}
      {ev.followUp && <p className="rounded-lg bg-brand/10 p-2"><b>Follow-up question:</b> {ev.followUp} <span className="text-xs text-muted">(not scored: think about it or write a short answer)</span></p>}
      {ideal && <div className="rounded-xl bg-panel2 p-3"><b>Ideal answer:</b><p className="mt-1">{ideal}</p></div>}
    </div>
  )
}

export function QuestionCard({ q, topic, best, onScored }: { q: Question; topic: TopicDef; best?: number; onScored: (score: number) => void }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [ev, setEv] = useState<Evaluation | null>(null)
  const [fu, setFu] = useState('')
  const { recordScore } = useApp()
  return (
    <div className="rounded-xl border border-line bg-panel">
      <button onClick={() => setOpen(!open)} className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left">
        <span><Badge tone="purple">{q.level}</Badge> <span className="ml-1 font-medium">{q.q}</span></span>
        {best !== undefined && <Badge tone={best >= 6 ? 'green' : 'amber'}>best {best}/10</Badge>}
      </button>
      {open && (
        <div className="space-y-3 border-t border-line p-4">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} aria-label="Your answer" placeholder="Apne shabdon mein jawab likho: WHAT, WHY, HOW aur WHEN…" className="w-full rounded-xl border border-line bg-bg p-3 text-sm outline-none focus:border-brand" />
          <Btn disabled={!text.trim()} onClick={() => { const e = evaluateAnswer(q, text); setEv(e); onScored(e.score); recordScore(topic.name, e.score) }}>Evaluate my answer</Btn>
          {ev && <><EvalView ev={ev} ideal={q.ideal} />
            <textarea value={fu} onChange={(e) => setFu(e.target.value)} rows={2} aria-label="Follow-up answer (not scored)" placeholder="Follow-up par apne notes (scored nahi)…" className="w-full rounded-xl border border-line bg-bg p-2 text-sm" /></>}
        </div>
      )}
    </div>
  )
}

export default function MasteryTopic() {
  const { topicId } = useParams()
  const t = topicById(topicId)
  const m = useMastery()
  const cmd = useLsSnapshot<Record<string, boolean>>('cmdDone', {})
  const prac = useLsSnapshot<Record<string, boolean>>('practiceDone', {})
  const [level, setLevel] = useState<Level | 'All'>('All')
  const [tb, setTb] = useState('')
  const [tbEval, setTbEval] = useState<Evaluation | null>(null)
  if (!t) return <Navigate to="/interview-mastery" replace />
  const p = m.get(t.id)
  const r = readiness(t, p, cmd, prac)
  const qs = t.questions.filter((q) => level === 'All' || q.level === level)
  const steps = t.scene.nodes.map((n, i) => ({ title: n.title, body: n.working, node: i }))

  // Interview practice lives inside the Theory tab as expandable sections, so the layout keeps exactly two tabs.
  const interviewExtra = (
    <>
      <Accordion title="Question bank (9 levels)" right={<Badge>{Object.keys(p.attempts).length} attempted</Badge>}>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5"><Btn variant={level === 'All' ? 'primary' : 'ghost'} onClick={() => setLevel('All')}>All ({t.questions.length})</Btn>
            {LEVELS.map((l) => { const n = t.questions.filter((q) => q.level === l).length; return n ? <Btn key={l} variant={level === l ? 'primary' : 'ghost'} onClick={() => setLevel(l)}>{l} ({n})</Btn> : null })}</div>
          <p className="text-xs text-muted">Answer in your own words. Scoring is a local rule-based check of concepts, clarity and practical thinking, not an AI.</p>
          {qs.map((q) => <QuestionCard key={q.id} q={q} topic={t} best={p.attempts[q.id]} onScored={(s) => m.recordAttempt(t.id, q.id, s)} />)}
        </div>
      </Accordion>
      <Accordion title="Teach-back: can you explain it?" right={<Badge tone={(p.teachback ?? 0) >= TEACHBACK_PASS ? 'green' : 'gray'}>{p.teachback === null ? 'not tried' : `best ${p.teachback}/10`}</Badge>}>
        <div className="space-y-3 text-sm"><p>{t.teachback.prompt}</p>
          <textarea value={tb} onChange={(e) => setTb(e.target.value)} rows={7} aria-label="Teach-back explanation" className="w-full rounded-xl border border-line bg-bg p-3 outline-none focus:border-brand" placeholder="Apne shabdon mein samjhao…" />
          <Btn disabled={!tb.trim()} onClick={() => { const e = evaluateAnswer({ points: t.teachback.points, followUp: 'Which part would you explain differently to a beginner?' }, tb); setTbEval(e); m.update(t.id, (cur) => ({ teachback: Math.max(cur.teachback ?? 0, e.score) })) }}>Evaluate explanation</Btn>
          {tbEval && <EvalView ev={tbEval} />}
          <p className="text-xs text-muted">Need {TEACHBACK_PASS}/10 for Interview Ready.</p></div>
      </Accordion>
      <Accordion title="Interview Ready checklist" right={r.ready ? <Badge tone="green">Interview Ready</Badge> : <Badge>{r.pct}%</Badge>}>
        <div className="space-y-3 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" className="accent-brand" checked={p.theory} onChange={(e) => m.update(t.id, () => ({ theory: e.target.checked }))} />I have read the theory</label>
          <ul className="space-y-2">{r.criteria.map((c) => <li key={c.id} className="flex items-start gap-2 rounded-lg bg-panel2 p-3">{c.done ? <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" /> : <Circle size={18} className="mt-0.5 shrink-0 text-muted" />}<div><b>{c.label}</b><p className="text-xs text-muted">{c.detail}</p></div></li>)}</ul>
          {!t.demo.practice.runner && <label className="flex items-center gap-2"><input type="checkbox" className="accent-brand" checked={p.practiceSelf} onChange={(e) => m.update(t.id, () => ({ practiceSelf: e.target.checked }))} />I did the terminal exercise myself and got the expected result (self-attested)</label>}
          <p className="text-xs text-muted">“Self-attested” means this app cannot verify it. Only tick what you really did.</p></div>
      </Accordion>
    </>
  )

  return (
    <>
      <p className="mb-2 text-xs text-muted"><Link to="/interview-mastery" className="hover:text-brand">Interview Mastery</Link> › <b className="text-fg">{t.name}</b></p>
      <PageHeader title={t.name} icon={Award} subtitle={t.tagline} actions={r.ready ? <Badge tone="green">Interview Ready ({r.practicalMode})</Badge> : <Badge>{r.pct}% to Interview Ready</Badge>} />
      <ProgressBar value={r.pct} className="mb-4 max-w-md" />
      <LearningWorkspace
        scene={t.scene}
        showData={t.id === 'mysql'}
        theory={({ onStep, activeNode }) => <TheoryBody intro={t.theory.definition} steps={steps} stepsTitle="How it works, step by step" topic={t} onStep={onStep} activeNode={activeNode} extra={interviewExtra} />}
        demo={<DemoBody intro={t.demo.intro} sandbox={t.demo.sandbox} code={t.demo.code} commands={t.demo.commands} commandsId={`iv:${t.id}`} debug={t.demo.debug} debugId={`iv:${t.id}:debug`} outputNotes={t.demo.outputNotes} practice={t.demo.practice} practiceId={`iv:${t.id}`} />}
      />
    </>
  )
}
