import { Link } from 'react-router-dom'
import { Accordion, Badge, CopyBtn } from '../../components/common/ui'
import type { TopicDef } from '../mastery/types'

export interface TheoryStep { title: string; body: string; node?: number }

function Bullets({ items, tone }: { items: string[]; tone?: string }) {
  return <ul className={`list-disc space-y-1 pl-5 text-sm ${tone ?? 'text-muted'}`}>{items.map((i) => <li key={i}>{i}</li>)}</ul>
}

/**
 * Theory content in expandable sections. Only sections that have data are shown, so nothing is invented.
 * Clicking a step asks the preview to highlight its node; `activeNode` highlights the step matching the preview.
 */
export default function TheoryBody({ intro, introTitle = 'Simple explanation (Hinglish)', steps, stepsTitle = 'Step-by-step working', example, topic, topicNote, onStep, activeNode, extra }: {
  intro?: string; introTitle?: string; steps?: TheoryStep[]; stepsTitle?: string; example?: { title: string; text: string }
  topic?: TopicDef; topicNote?: string; onStep?: (node: number) => void; activeNode?: number | null; extra?: React.ReactNode
}) {
  const t = topic
  return (
    <div className="space-y-2">
      {topicNote && <p className="rounded-lg bg-brand/10 p-2 text-xs">{topicNote}</p>}
      {intro && <Accordion defaultOpen title={introTitle}><p className="text-sm leading-relaxed">{intro}</p></Accordion>}
      {t && <Accordion defaultOpen title="Definition, Why, What and How">
        <div className="space-y-3 text-sm"><div><b>Definition (what):</b> {t.theory.definition}</div><div><b>Why (purpose):</b> {t.theory.purpose}</div><div><b>How (working):</b> {t.theory.working}</div>
          <div className="grid gap-2 sm:grid-cols-3">{(['why', 'how', 'when'] as const).map((k) => <div key={k} className="rounded-lg bg-panel2 p-2"><div className="text-[10px] font-bold uppercase text-brand">{k}</div>{t.whyHowWhen[k]}</div>)}</div></div></Accordion>}
      {steps && steps.length > 0 && (
        <Accordion defaultOpen title={stepsTitle} right={<span className="text-xs">click a step to highlight it in the preview</span>}>
          <ol className="space-y-2">{steps.map((s, i) => {
            const active = s.node !== undefined && activeNode === s.node
            return (
              <li key={s.title + i}>
                <button onClick={() => s.node !== undefined && onStep?.(s.node)} aria-current={active ? 'step' : undefined} disabled={s.node === undefined}
                  className={`flex w-full gap-3 rounded-xl border p-2.5 text-left text-sm transition ${active ? 'border-brand bg-brand/10' : 'border-line hover:border-brand/60'} disabled:cursor-default`}>
                  <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${active ? 'grad-bg text-white' : 'bg-panel2'}`}>{i + 1}</span>
                  <span><b>{s.title}</b><span className="block text-muted">{s.body}</span></span>
                </button>
              </li>)
          })}</ol></Accordion>
      )}
      {example && <Accordion defaultOpen title="Real-world example"><p className="text-sm">{example.text}</p></Accordion>}
      {t && <>
        <Accordion title="Real-world examples"><Bullets items={t.theory.realWorld} /></Accordion>
        <Accordion title="Advantages and disadvantages" right={<Badge tone="gray">{t.theory.advantages.length}+{t.theory.disadvantages.length}</Badge>}>
          <div className="grid gap-4 sm:grid-cols-2"><div><h4 className="mb-1 text-sm font-bold text-emerald-500">Advantages</h4><Bullets items={t.theory.advantages} /></div><div><h4 className="mb-1 text-sm font-bold text-amber-500">Disadvantages</h4><Bullets items={t.theory.disadvantages} /></div></div>
          <div className="mt-3"><h4 className="mb-1 text-sm font-bold text-rose-500">Limitations</h4><Bullets items={t.theory.limitations} /></div></Accordion>
        <Accordion title="Architecture concepts and internal working"><div className="space-y-3 text-sm"><div><b>Architecture:</b> {t.theory.architecture}</div><div><b>Internal working (detailed):</b> {t.theory.internals}</div></div></Accordion>
        <Accordion title="Interview-ready answers (30-second and 2-minute)">
          <div className="space-y-3 text-sm">
            {([['30-second answer', t.answers.s30], ['2-minute professional answer', t.answers.m2], ['Detailed technical explanation', t.answers.detailed]] as const).map(([h, a]) => (
              <div key={h}><div className="mb-1 flex items-center justify-between"><b>{h}</b><CopyBtn text={a} /></div><p className="text-muted">{a}</p></div>))}
            <p className="text-xs text-muted">Use your own words and describe only experience you really have.</p></div></Accordion>
        <Accordion title="Common mistakes and best practices"><div className="grid gap-4 sm:grid-cols-2"><div><h4 className="mb-1 text-sm font-bold text-rose-500">Common mistakes</h4><Bullets items={t.mistakes} /></div><div><h4 className="mb-1 text-sm font-bold text-emerald-500">Best practices</h4><Bullets items={t.bestPractices} /></div></div></Accordion>
        <Accordion title="Related technologies and comparisons"><div className="space-y-1 text-sm">{t.related.map((r) => <p key={r.name}><b>{r.name}:</b> <span className="text-muted">{r.compare}</span></p>)}</div></Accordion>
        <Accordion title="Related interview questions" right={<Badge tone="purple">{Math.min(6, t.questions.length)} of {t.questions.length}</Badge>}>
          <div className="space-y-2">{t.questions.slice(0, 6).map((q) => (
            <Accordion key={q.id} title={<span className="text-sm font-medium"><Badge tone="purple">{q.level}</Badge> {q.q}</span>}><p className="text-sm text-muted"><b className="text-fg">Ideal answer:</b> {q.ideal}</p></Accordion>))}
            <Link to={`/interview-mastery/${t.id}`} className="inline-block text-sm text-brand">Open the full question bank, teach-back and mock interview →</Link></div></Accordion>
      </>}
      {extra}
    </div>
  )
}
