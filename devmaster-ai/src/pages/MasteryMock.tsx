import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mic } from 'lucide-react'
import { Badge, Btn, Card, DemoBadge, PageHeader } from '../components/common/ui'
import { evaluateAnswer } from '../features/mastery/evaluate'
import { TOPICS } from '../features/mastery/topics'
import { useMastery } from '../features/mastery/useMastery'
import { LEVELS, type Evaluation, type Level, type Question } from '../features/mastery/types'
import { useApp } from '../lib/AppState'
import { EvalView } from './MasteryTopic'

interface Item { q: Question; topicId: string; topicName: string }
interface Result extends Item { ev: Evaluation }

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }

export default function MasteryMock() {
  const { recordScore } = useApp()
  const m = useMastery()
  const [topic, setTopic] = useState('all')
  const [level, setLevel] = useState<Level | 'All'>('All')
  const [count, setCount] = useState(5)
  const [session, setSession] = useState<Item[] | null>(null)
  const [i, setI] = useState(0)
  const [answer, setAnswer] = useState('')
  const [ev, setEv] = useState<Evaluation | null>(null)
  const [results, setResults] = useState<Result[]>([])

  const start = () => {
    const pool: Item[] = TOPICS.filter((t) => topic === 'all' || t.id === topic).flatMap((t) => t.questions.filter((q) => level === 'All' || q.level === level).map((q) => ({ q, topicId: t.id, topicName: t.name })))
    setSession(shuffle(pool).slice(0, count)); setI(0); setAnswer(''); setEv(null); setResults([])
  }
  const cur = session?.[i]
  const submit = () => {
    if (!cur) return
    const e = evaluateAnswer(cur.q, answer)
    setEv(e); setResults((r) => [...r, { ...cur, ev: e }])
    m.recordAttempt(cur.topicId, cur.q.id, e.score); recordScore(cur.topicName, e.score)
  }
  const next = () => { setI(i + 1); setAnswer(''); setEv(null) }
  const done = session !== null && i >= session.length

  const byTopic = [...new Set(results.map((r) => r.topicName))].map((n) => { const rs = results.filter((r) => r.topicName === n); return { n, avg: rs.reduce((s, r) => s + r.ev.score, 0) / rs.length } })
  const missed = results.flatMap((r) => r.ev.missed.map((x) => ({ topic: r.topicName, label: x.label, explain: x.explain })))

  return (
    <>
      <PageHeader title="Mock Interview" icon={Mic} subtitle="One question at a time. Answer, get a scored evaluation, see what was missing, then a follow-up." actions={<DemoBadge />} />
      <Card className="mb-4 space-y-1 text-sm text-muted">The interviewer is a scripted question bank with a local rule-based evaluator, not an AI. It checks concepts, clarity and practical thinking and cannot judge real experience. <Link to="/interview-mastery" className="text-brand">Back to Interview Mastery</Link></Card>

      {session === null ? (
        <Card className="space-y-3 text-sm">
          <h3 className="font-bold">Set up your round</h3>
          <div className="flex flex-wrap gap-3">
            <label className="flex flex-col gap-1">Topic<select aria-label="Topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="rounded-lg border border-line bg-panel px-3 py-2"><option value="all">All topics</option>{TOPICS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
            <label className="flex flex-col gap-1">Level<select aria-label="Level" value={level} onChange={(e) => setLevel(e.target.value as Level | 'All')} className="rounded-lg border border-line bg-panel px-3 py-2"><option>All</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
            <label className="flex flex-col gap-1">Questions<select aria-label="Number of questions" value={count} onChange={(e) => setCount(+e.target.value)} className="rounded-lg border border-line bg-panel px-3 py-2">{[3, 5, 8, 10].map((n) => <option key={n}>{n}</option>)}</select></label>
          </div>
          <Btn onClick={start}>Start interview</Btn>
        </Card>
      ) : done ? (
        <div className="space-y-4">
          <Card className="space-y-2 text-center"><h3 className="text-xl font-bold">Round complete</h3>
            {results.length > 0 ? <p className="grad-text text-4xl font-extrabold">{(results.reduce((s, r) => s + r.ev.score, 0) / results.length).toFixed(1)}/10</p> : <p className="text-muted">No questions matched your filters.</p>}
            <div className="flex flex-wrap justify-center gap-1">{byTopic.map((b) => <Badge key={b.n} tone={b.avg >= 6 ? 'green' : 'red'}>{b.n}: {b.avg.toFixed(1)}</Badge>)}</div>
            <Btn onClick={() => setSession(null)}>New round</Btn></Card>
          {missed.length > 0 && <Card className="space-y-2 text-sm"><h3 className="font-bold">What to revise (points you missed)</h3><ul className="space-y-1">{missed.slice(0, 12).map((x, n) => <li key={n} className="rounded-lg bg-rose-500/10 p-2"><Badge>{x.topic}</Badge> <b>{x.label}</b><p className="text-muted">{x.explain}</p></li>)}</ul></Card>}
        </div>
      ) : cur && (
        <Card className="space-y-3">
          <div className="flex items-center justify-between text-xs text-muted"><span>Question {i + 1} of {session.length}</span><span><Badge tone="purple">{cur.topicName}</Badge> <Badge>{cur.q.level}</Badge></span></div>
          <div className="rounded-2xl bg-panel2 px-4 py-3 text-lg font-semibold"><span className="mr-1 text-brand">Interviewer:</span>{cur.q.q}</div>
          <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} disabled={!!ev} rows={6} aria-label="Your answer" placeholder="Apna jawab likho. WHAT, WHY, HOW aur WHEN cover karo…" className="w-full rounded-xl border border-line bg-bg p-3 text-sm outline-none focus:border-brand" />
          {!ev ? <Btn onClick={submit} disabled={!answer.trim()}>Submit answer</Btn> : <><EvalView ev={ev} ideal={cur.q.ideal} /><Btn onClick={next}>{i + 1 === session.length ? 'Finish' : 'Next question'}</Btn></>}
        </Card>
      )}
    </>
  )
}
