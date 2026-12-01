import { useMemo, useState } from 'react'
import { Briefcase } from 'lucide-react'
import { POOL, ROLES, type Question } from '../data/interview'
import { Badge, Btn, Card, DemoBadge, Empty, PageHeader } from '../components/common/ui'
import { useApp } from '../lib/AppState'

interface Result { score: number; matched: string[]; missed: string[] }

// Local keyword-coverage scoring. This is NOT an AI evaluation.
function evaluate(q: Question, answer: string): Result {
  const a = answer.toLowerCase()
  const matched = q.keywords.filter((k) => a.includes(k))
  const missed = q.keywords.filter((k) => !a.includes(k))
  const coverage = matched.length / q.keywords.length
  const lengthBonus = Math.min(answer.trim().split(/\s+/).length / 40, 1) * 2
  const score = answer.trim() ? Math.min(10, Math.round(coverage * 8 + lengthBonus)) : 0
  return { score, matched, missed }
}

export default function Interview() {
  const { recordScore, weakTopics } = useApp()
  const [role, setRole] = useState(Object.keys(ROLES)[0])
  const questions = useMemo(() => ROLES[role].map((id) => POOL[id]), [role])
  const [idx, setIdx] = useState(0)
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [scores, setScores] = useState<number[]>([])
  const cur = questions[idx]
  const finished = idx >= questions.length

  const pick = (r: string) => { setRole(r); setIdx(0); setAnswer(''); setResult(null); setScores([]) }
  const submit = () => {
    const r = evaluate(cur, answer)
    setResult(r); setScores((s) => [...s, r.score]); recordScore(cur.topic, r.score)
  }
  const next = () => { setIdx(idx + 1); setAnswer(''); setResult(null) }
  const weak = Object.entries(weakTopics).filter(([, s]) => s < 6)

  return (
    <>
      <PageHeader title="Interview Preparation" icon={Briefcase} subtitle="Pick a role, answer sample questions, compare with the ideal answer"
        actions={<DemoBadge />} />
      <div className="mb-4 flex flex-wrap gap-2">
        {Object.keys(ROLES).map((r) => <Btn key={r} variant={r === role ? 'primary' : 'ghost'} onClick={() => pick(r)}>{r}</Btn>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          {finished ? (
            <div className="space-y-3 text-center">
              <h2 className="text-xl font-bold">Round complete</h2>
              <p className="text-4xl font-extrabold grad-text">{(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)}/10</p>
              <p className="text-sm text-muted">Average over {scores.length} questions ({role}). Scores use local keyword matching.</p>
              <Btn onClick={() => pick(role)}>Restart round</Btn>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Question {idx + 1} of {questions.length}</span><Badge tone="purple">{cur.topic}</Badge>
              </div>
              <h2 className="text-lg font-semibold">{cur.q}</h2>
              <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={5} disabled={!!result}
                placeholder="Type your answer in your own words…" className="w-full rounded-xl border border-line bg-bg p-3 text-sm outline-none focus:border-brand" />
              {!result ? <Btn onClick={submit} disabled={!answer.trim()}>Submit answer</Btn> : (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-3">
                    <span className="grad-text text-3xl font-extrabold">{result.score}/10</span>
                    <span className="text-xs text-muted">Sample evaluation: keyword coverage + answer length. Not an AI review.</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {result.matched.map((k) => <Badge key={k} tone="green">{k}</Badge>)}
                    {result.missed.map((k) => <Badge key={k} tone="red">missing: {k}</Badge>)}
                  </div>
                  <div className="rounded-xl bg-panel2 p-3"><span className="text-xs font-semibold uppercase text-muted">Ideal answer</span><p>{cur.ideal}</p></div>
                  <Btn onClick={next}>{idx + 1 === questions.length ? 'Finish' : 'Next question'}</Btn>
                </div>
              )}
            </div>
          )}
        </Card>
        <Card>
          <h3 className="mb-3 font-bold">Weak topics</h3>
          {weak.length === 0 ? <Empty icon={Briefcase} title="No weak topics yet" hint="Topics scoring below 6/10 appear here." /> : (
            <ul className="space-y-2 text-sm">{weak.map(([t, s]) => (
              <li key={t} className="flex items-center justify-between rounded-lg bg-rose-500/10 px-3 py-2"><span>{t}</span><Badge tone="red">{s}/10</Badge></li>
            ))}</ul>
          )}
        </Card>
      </div>
    </>
  )
}
