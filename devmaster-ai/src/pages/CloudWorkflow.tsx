import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, Circle, ExternalLink, MousePointerClick } from 'lucide-react'
import { Badge, Btn, Card, CodeBlock, CopyBtn, PageHeader } from '../components/common/ui'
import LessonVisual from '../features/learning/LessonVisual'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useApp } from '../lib/AppState'
import type { Lang } from '../lib/i18n'
import { HOSTINGER_LARAVEL } from '../features/cloud/hostingerLaravel'
import { STATUS_LABEL } from '../features/cloud/providers'
import type { DashboardPath, Risk, SourceKind, WorkflowStep } from '../features/cloud/workflowTypes'

const riskTone: Record<Risk, 'green' | 'amber' | 'red'> = { 'read-only': 'green', 'changes-server': 'amber', destructive: 'red' }
const kindLabel: Record<SourceKind, string> = { 'hostinger-official': 'Hostinger docs (read)', 'vendor-official': 'Official tool docs (read)', 'generic-linux': 'Standard practice (not fetched)' }
const kindTone: Record<SourceKind, 'green' | 'blue' | 'gray'> = { 'hostinger-official': 'green', 'vendor-official': 'blue', 'generic-linux': 'gray' }
const SIDEBAR = ['Overview', 'Settings', 'OS & Panel', 'Backups & Monitoring', 'Security', 'API', 'DNS Manager']

// ILLUSTRATION built from menu labels that Hostinger's documentation names. It is not a screenshot of hPanel.
function PathIllustration({ d }: { d: DashboardPath }) {
  return (
    <figure className="rounded-xl border border-dashed border-line bg-panel2 p-3" aria-label="Illustration of the dashboard click path">
      <div className="mb-2 flex flex-wrap items-center gap-2"><Badge tone="amber">ILLUSTRATION</Badge><span className="text-xs text-muted">Not an actual Hostinger screenshot. Your hPanel may look different.</span></div>
      <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
        <ul className="space-y-1 rounded-lg bg-bg p-2 text-xs">
          {SIDEBAR.map((s) => (
            <li key={s} className={`rounded px-2 py-1 ${d.highlight === s ? 'bg-brand/20 font-bold ring-1 ring-brand' : 'text-muted'}`}>{d.highlight === s && <MousePointerClick size={11} className="mr-1 inline" />}{s}</li>
          ))}
        </ul>
        <ol className="space-y-1 text-sm">
          {d.trail.map((t, i) => (
            <li key={t} className="flex items-center gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full grad-bg text-[11px] font-bold text-white">{i + 1}</span><span>Click <b>{t}</b></span></li>
          ))}
        </ol>
      </div>
      <figcaption className="mt-2 text-xs text-muted">{d.verified ? 'Menu labels were read from Hostinger documentation on the check date.' : 'Labels not verified.'} {d.caveat}</figcaption>
    </figure>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="space-y-2"><h4 className="text-xs font-bold uppercase tracking-wide text-muted">{title}</h4>{children}</section>
}

function StepBody({ step, lang, done, toggle }: { step: WorkflowStep; lang: Lang; done: Record<string, boolean>; toggle: (k: string) => void }) {
  return (
    <div className="space-y-5 text-sm">
      <Section title="Why it is needed"><p>{step.why[lang]}</p></Section>
      <Section title="What to select / enter"><p>{step.what[lang]}</p></Section>
      {step.dashboard && <Section title="Dashboard navigation"><PathIllustration d={step.dashboard} /></Section>}
      {step.commands.length > 0 && (
        <Section title="Commands (copy only: you run them on your own VPS)">
          <ol className="space-y-3">
            {step.commands.map((c, i) => (
              <li key={i} className="space-y-2 rounded-xl border border-line bg-bg p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={riskTone[c.risk]}>{c.risk}</Badge><Badge>COPY-ONLY</Badge>
                </div>
                <div className="flex items-start justify-between gap-2 rounded-lg bg-[#0b1026] p-2">
                  <code className="min-w-0 flex-1 whitespace-pre-wrap break-all font-mono text-xs text-slate-200">$ {c.cmd}</code>
                  <CopyBtn text={c.cmd} label="Copy command" />
                </div>
                <p>{c.purpose[lang]}</p>
                {c.warning && <p className="flex gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-xs text-rose-500"><AlertTriangle size={14} className="shrink-0" />{c.warning}</p>}
                <div><span className="text-xs font-bold uppercase text-muted">Sample output <span className="font-normal normal-case">(typical, hand-written, not captured from a real run)</span></span>
                  <pre className="[overflow-wrap:anywhere] whitespace-pre-wrap rounded-lg bg-panel2 p-2 font-mono text-xs">{c.sample}</pre></div>
              </li>
            ))}
          </ol>
        </Section>
      )}
      {step.configs.map((cf) => (
        <Section key={cf.title} title={`Configuration: ${cf.title}`}>
          <CodeBlock code={cf.code} lang={cf.lang} />
          {cf.note && <p className="text-xs text-muted">{cf.note[lang]}</p>}
        </Section>
      ))}
      <Section title="Expected result"><p>{step.expected}</p></Section>
      <Section title="Common errors and troubleshooting">
        <ul className="space-y-2">{step.errors.map((e) => <li key={e.problem} className="rounded-lg bg-panel2 p-2"><b>{e.problem}</b><br /><span className="text-muted">{e.fix}</span></li>)}</ul>
      </Section>
      <Section title="Safety warnings">
        <ul className="space-y-1">{step.warnings.map((w) => <li key={w} className="flex gap-2 text-amber-500"><AlertTriangle size={14} className="mt-0.5 shrink-0" /><span className="text-fg">{w}</span></li>)}</ul>
      </Section>
      <Section title="Completion checklist">
        <ul className="space-y-1">
          {step.checklist.map((c, i) => {
            const k = `${step.id}:${i}`
            return <li key={k}><button onClick={() => toggle(k)} aria-pressed={!!done[k]} className="flex items-start gap-2 text-left">
              {done[k] ? <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-500" /> : <Circle size={17} className="mt-0.5 shrink-0 text-muted" />}<span>{c}</span></button></li>
          })}
        </ul>
      </Section>
      <Section title="Sources for this step">
        <ul className="space-y-1 text-xs">
          {step.sources.map((s) => (
            <li key={s.title} className="flex flex-wrap items-center gap-2">
              <Badge tone={kindTone[s.kind]}>{kindLabel[s.kind]}</Badge>
              {s.url ? <a href={s.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-brand">{s.title}<ExternalLink size={11} /></a> : <span>{s.title}</span>}
              <span className="text-muted">{s.checkedOn ? `checked ${s.checkedOn}` : 'not checked'}{s.published ? `, page dated ${s.published}` : ''}</span>
            </li>
          ))}
        </ul>
        {step.unverified && <ul className="mt-2 space-y-1 text-xs">{step.unverified.map((u) => <li key={u} className="rounded bg-amber-500/10 p-2 text-amber-500"><b>Unverified:</b> <span className="text-fg">{u}</span></li>)}</ul>}
      </Section>
    </div>
  )
}

export default function CloudWorkflow() {
  const wf = HOSTINGER_LARAVEL
  const [idx, setIdx] = useState(0)
  const { lang, setLang } = useApp() // global language (header selector); the buttons below are a shortcut to the same setting
  const [done, setDone] = useLocalStorage<Record<string, boolean>>('cloud.hostinger.laravel', {})
  const toggle = (k: string) => setDone((d) => ({ ...d, [k]: !d[k] }))
  const step = wf.steps[idx]
  const stepDone = (s: WorkflowStep) => s.checklist.every((_, i) => done[`${s.id}:${i}`])
  const finished = useMemo(() => wf.steps.filter(stepDone).length, [done]) // eslint-disable-line react-hooks/exhaustive-deps
  const m = wf.meta

  return (
    <>
      <Link to="/cloud/hostinger" className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-fg"><ArrowLeft size={14} /> Hostinger</Link>
      <PageHeader title={m.title} subtitle={`${wf.steps.length} stages - ${finished} completed (all checklist items ticked)`} />

      <Card className="mb-4 space-y-2 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="amber">{STATUS_LABEL[m.status]}</Badge>
          <span className="text-xs text-muted">Last checked {m.lastChecked}. Product context: {m.product}.</span>
        </div>
        <details><summary className="cursor-pointer text-xs font-semibold">Why this is not marked CURRENT</summary>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-muted">{m.statusReason.map((r) => <li key={r}>{r}</li>)}</ul></details>
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge tone="green">LIVE GUIDED: you perform each action in your own account</Badge>
          <Badge tone="gray">LIVE CONNECTED: not available, no provider integration exists</Badge>
          <Badge tone="gray">SIMULATION: only the hand-written sample outputs</Badge>
        </div>
        <p className="text-xs text-muted">DEVMASTER AI never connects to your Hostinger account, never runs these commands and never asks for passwords or private keys. A VPS is a paid recurring service; check pricing on Hostinger before buying.</p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <nav aria-label="Workflow stages" className="flex flex-wrap gap-1">
            {wf.steps.map((s, i) => (
              <button key={s.id} onClick={() => setIdx(i)} aria-current={i === idx ? 'step' : undefined} title={s.title}
                className={`h-8 w-8 rounded-lg text-xs font-bold ${i === idx ? 'grad-bg text-white' : stepDone(s) ? 'bg-emerald-500/20 text-emerald-500' : 'border border-line bg-panel2'}`}>{s.n}</button>
            ))}
          </nav>
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold">Step {step.n}/{wf.steps.length}: {step.title}</h3>
              <div className="flex gap-1" role="group" aria-label="Language">
                {(['en', 'hi'] as const).map((l) => <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={`rounded-lg px-2 py-1 text-xs ${lang === l ? 'grad-bg text-white' : 'border border-line bg-panel2'}`}>{l === 'en' ? 'English' : 'Hinglish'}</button>)}
              </div>
            </div>
            <StepBody step={step} lang={lang} done={done} toggle={toggle} />
            <div className="flex justify-between border-t border-line pt-3">
              <Btn variant="ghost" onClick={() => setIdx(idx - 1)} disabled={idx === 0}><ChevronLeft size={15} />Previous</Btn>
              <Btn onClick={() => setIdx(idx + 1)} disabled={idx === wf.steps.length - 1}>Next<ChevronRight size={15} /></Btn>
            </div>
          </Card>
        </div>
        <div className="min-w-0 lg:sticky lg:top-4 lg:self-start">
          <LessonVisual scene={wf.scene} focus={step.sceneNode !== undefined ? { node: step.sceneNode, nonce: step.n } : undefined} />
        </div>
      </div>
    </>
  )
}
