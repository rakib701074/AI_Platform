import { lazy, Suspense, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { Badge, Btn, Card, CodeBlock, ProgressBar, Spinner } from '../../components/common/ui'
import { buildSequence } from '../../lib/sequence'
import { STAGES } from './stages'

const FlowScene = lazy(() => import('../../components/visual-lab/FlowScene'))
const SEQ = buildSequence(STAGES.length, 'oneway')

export const stageProgress = (checks: Record<string, boolean[]> | undefined, id: string) => {
  const s = STAGES.find((x) => x.id === id)!
  const done = (checks?.[id] ?? []).filter(Boolean).length
  return { done, total: s.checklist.length, pct: Math.round((done / s.checklist.length) * 100) }
}
export const overallProgress = (checks?: Record<string, boolean[]>) => {
  const all = STAGES.reduce((a, s) => a + s.checklist.length, 0)
  const done = STAGES.reduce((a, s) => a + stageProgress(checks, s.id).done, 0)
  return Math.round((done / all) * 100)
}

// Interactive project lifecycle: 3D arc + 2D chips + stage details. 3D, diagram and details share one selection.
export default function LifecycleExplorer({ checks, onToggle }: { checks?: Record<string, boolean[]>; onToggle?: (stageId: string, index: number, value: boolean) => void }) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [selected, setSelected] = useState(0)
  const active = SEQ[step]
  const shown = playing ? active : selected
  const st = STAGES[shown]
  const sp = stageProgress(checks, st.id)

  const colors = useMemo(() => STAGES.map((s) => { if (!checks) return ''; const p = stageProgress(checks, s.id); return p.pct === 100 ? '#22c55e' : p.pct > 0 ? '#f59e0b' : '' }), [checks])
  const go = (s: number) => { const c = Math.max(0, Math.min(SEQ.length - 1, s)); setPlaying(false); setStep(c); setSelected(SEQ[c]) }
  const pick = (i: number) => { setPlaying(false); setSelected(i); setStep(i) }
  const toggle = () => { if (playing) setSelected(active); setPlaying(!playing) }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2">
      <div className="space-y-3">
        <Card className="space-y-3 p-3">
          <div className="flex items-center justify-between"><h3 className="font-bold">Project lifecycle (3D)</h3>
            {checks && <Badge tone="purple">Your progress: {overallProgress(checks)}%</Badge>}</div>
          <div className="h-[340px] overflow-hidden rounded-xl border border-line">
            <Suspense fallback={<Spinner label="Loading 3D…" />}>
              <FlowScene nodes={STAGES.map((s) => ({ title: s.title, color: s.color }))} colors={colors} sequence={SEQ} step={step} playing={playing} speed={speed}
                onAdvance={() => setStep((s) => (s + 1 >= SEQ.length ? 0 : s + 1))} selected={shown} onSelect={pick} layout="arc" />
            </Suspense>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Btn onClick={toggle}>{playing ? <Pause size={15} /> : <Play size={15} />}{playing ? 'Pause' : 'Play'}</Btn>
            <Btn variant="ghost" onClick={() => go(step - 1)} disabled={step === 0}><ChevronLeft size={15} />Prev</Btn>
            <Btn variant="ghost" onClick={() => go(step + 1)} disabled={step >= SEQ.length - 1}>Next<ChevronRight size={15} /></Btn>
            <Btn variant="ghost" onClick={() => go(0)}><RotateCcw size={15} />Restart</Btn>
            <label className="flex items-center gap-2 text-xs">Speed<input type="range" min={0.25} max={3} step={0.25} value={speed} onChange={(e) => setSpeed(+e.target.value)} className="w-24 accent-brand" aria-label="Animation speed" />{speed}x</label>
          </div>
          <p className="text-xs text-muted">Stage {shown + 1} of {STAGES.length}. {checks ? 'Green = checklist complete, amber = in progress.' : 'Open a project to see your own progress here.'} Click a stage in 3D or below.</p>
        </Card>
        <Card className="p-3">
          <h3 className="mb-2 font-bold">Idea → Production (2D)</h3>
          <div className="flex flex-wrap items-center gap-1.5">{STAGES.map((s, i) => {
            const p = stageProgress(checks, s.id)
            return (<div key={s.id} className="flex items-center gap-1.5">
              <button onClick={() => pick(i)} aria-pressed={shown === i} className={`rounded-xl border px-2 py-1 text-xs font-semibold transition ${active === i ? 'grad-bg border-transparent text-white' : shown === i ? 'border-brand bg-brand/15' : 'border-line bg-panel2 text-muted hover:text-fg'}`}>
                <span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: checks && p.pct === 100 ? '#22c55e' : s.color }} />{s.title}</button>
              {i < STAGES.length - 1 && <ArrowRight size={12} className="shrink-0 text-muted" />}</div>)
          })}</div>
        </Card>
      </div>

      <Card className="space-y-3 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-bold">{shown + 1}. {st.title}</h3><Badge tone="blue">{st.group}</Badge></div>
        <p><b>Kya karna hai (what):</b> {st.what}</p>
        <p><b>Kyun zaroori hai (why):</b> {st.why}</p>
        <div className="grid grid-cols-2 gap-2"><div className="rounded-lg bg-panel2 p-2"><div className="text-[10px] font-bold uppercase text-muted">Input</div>{st.input}</div><div className="rounded-lg bg-panel2 p-2"><div className="text-[10px] font-bold uppercase text-muted">Output</div>{st.output}</div></div>
        <div><b>How:</b><ol className="list-decimal space-y-0.5 pl-5">{st.how.map((h) => <li key={h}>{h}</li>)}</ol></div>
        <div className="rounded-xl bg-brand/10 p-2"><b>Example:</b> {st.example}</div>
        {st.commands.length > 0 && <div className="space-y-2"><b>Commands (run in your own terminal, copy only):</b>{st.commands.map((c) => <div key={c.cmd}><CodeBlock code={`$ ${c.cmd}`} lang="terminal" /><p className="text-xs text-muted">Expected: {c.expected}</p></div>)}</div>}
        <p><b>Expected result:</b> {st.result}</p>
        <div><b>Common mistakes:</b><ul className="list-disc pl-5 text-muted">{st.mistakes.map((m) => <li key={m}>{m}</li>)}</ul></div>
        <div><b>Related lessons:</b> <span className="inline-flex flex-wrap gap-2">{st.related.map((r) => <Link key={r.to + r.label} to={r.to} className="text-brand hover:underline">{r.label} →</Link>)}</span></div>
        <div className="rounded-xl border border-line p-3">
          <div className="mb-1 flex items-center justify-between"><b>Completion checklist</b><span className="text-xs text-muted">{checks ? `${sp.done}/${sp.total}` : 'read-only here'}</span></div>
          {checks && <ProgressBar value={sp.pct} className="mb-2" />}
          <ul className="space-y-1">{st.checklist.map((c, i) => (
            <li key={c}><label className="flex items-center gap-2"><input type="checkbox" className="accent-brand" disabled={!onToggle} checked={!!checks?.[st.id]?.[i]} onChange={(e) => onToggle?.(st.id, i, e.target.checked)} />{c}</label></li>))}</ul>
        </div>
      </Card>
    </div>
  )
}
