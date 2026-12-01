import { useState } from 'react'
import { Btn, Card, ProgressBar } from '../../../components/common/ui'
import { recommendArchitecture, ARCHS } from '../generate'
import { GENERIC_QUESTIONS, templateById, type Question } from '../templates'
import type { Project, Updater } from '../types'

export const questionsFor = (p: Project): Question[] => {
  const t = templateById(p.templateId)
  return [...GENERIC_QUESTIONS.slice(0, 2), ...t.questions, ...GENERIC_QUESTIONS.slice(2)]
}

// Client discovery, one question at a time. Answers feed the SRS and the architecture recommendation.
export default function DiscoveryTab({ p, update }: { p: Project; update: Updater }) {
  const qs = questionsFor(p)
  const firstOpen = qs.findIndex((q) => !p.answers[q.id])
  const [i, setI] = useState(firstOpen === -1 ? 0 : firstOpen)
  const q = qs[i]
  const [draft, setDraft] = useState(p.answers[q.id] ?? '')
  const answered = qs.filter((x) => p.answers[x.id]).length
  const go = (n: number) => { const c = Math.max(0, Math.min(qs.length - 1, n)); setI(c); setDraft(p.answers[qs[c].id] ?? '') }
  const save = (v: string) => { update((cur) => ({ answers: { ...cur.answers, [q.id]: v } })); if (i < qs.length - 1) go(i + 1) }
  const rec = recommendArchitecture(p)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3">
      <Card className="space-y-4 lg:col-span-2">
        <div className="flex items-center justify-between text-xs text-muted"><span>Question {i + 1} of {qs.length}</span><span>{answered} answered</span></div>
        <ProgressBar value={(answered / qs.length) * 100} />
        <div className="rounded-2xl bg-panel2 px-4 py-3"><b className="mr-1">Discovery:</b>{q.text}</div>
        {q.type === 'choice' ? (
          <div className="flex flex-wrap gap-2">{q.options!.map((o) => <Btn key={o} variant={p.answers[q.id] === o ? 'primary' : 'ghost'} onClick={() => save(o)}>{o}</Btn>)}</div>
        ) : (
          <>
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} aria-label="Your answer" placeholder="Client ka jawab yahan likho…" className="w-full rounded-xl border border-line bg-bg p-3 text-sm outline-none focus:border-brand" />
            <div className="flex gap-2"><Btn onClick={() => save(draft.trim())} disabled={!draft.trim()}>Save & next</Btn></div>
          </>
        )}
        <div className="flex gap-2"><Btn variant="ghost" onClick={() => go(i - 1)} disabled={i === 0}>Back</Btn><Btn variant="ghost" onClick={() => go(i + 1)} disabled={i === qs.length - 1}>Skip</Btn></div>
      </Card>
      <Card className="space-y-2 text-sm">
        <h3 className="font-bold">What your answers change</h3>
        <p>Recommended architecture: <b>{ARCHS[rec.id].name}</b></p>
        <ul className="list-disc space-y-1 pl-5 text-muted">{rec.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
        {rec.warnings.map((w) => <p key={w} className="text-amber-500">{w}</p>)}
        <h3 className="pt-2 font-bold">Answers so far</h3>
        <ul className="space-y-1">{qs.map((x, n) => <li key={x.id}><button className="text-left hover:text-brand" onClick={() => go(n)}><span className={p.answers[x.id] ? 'text-emerald-500' : 'text-muted'}>{p.answers[x.id] ? '✓' : '○'}</span> {x.text.slice(0, 48)}{x.text.length > 48 ? '…' : ''}</button></li>)}</ul>
      </Card>
    </div>
  )
}
