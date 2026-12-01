import { useMemo } from 'react'
import { Badge, Btn, Card } from '../../../components/common/ui'
import { archLayers, LayeredDiagram, SequenceDiagram } from '../diagrams'
import { activeArch, ARCHS, buildRoadmap, defaultInfra, recommendArchitecture, recommendStack, securityDesign, STACKS, activeStack } from '../generate'
import { templateById, type ArchId } from '../templates'
import type { Project, Updater } from '../types'

const IDS = Object.keys(ARCHS) as ArchId[]

export default function ArchitectureTab({ p, update }: { p: Project; update: Updater }) {
  const t = templateById(p.templateId)
  const rec = recommendArchitecture(p)
  const arch = activeArch(p)
  const stack = activeStack(p)
  const stackRec = recommendStack(p)
  const road = useMemo(() => buildRoadmap(p), [p])
  const infra = p.infra ?? defaultInfra(p)
  const infraTotal = infra.reduce((s, i) => s + i.monthly, 0)
  const devCost = road.personWeeks * p.weeklyRate
  const setInfra = (i: number, monthly: number) => update({ infra: infra.map((x, j) => (j === i ? { ...x, monthly } : x)) })

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <h3 className="font-bold">Architecture style</h3>
        <div className="flex flex-wrap gap-2">{IDS.map((id) => <Btn key={id} variant={arch === id ? 'primary' : 'ghost'} onClick={() => update({ archId: id })}>{ARCHS[id].name}{rec.id === id ? ' (recommended)' : ''}</Btn>)}
          {p.archId && <Btn variant="ghost" onClick={() => update({ archId: null })}>Use recommendation</Btn>}</div>
        <div className="grid gap-3 text-sm md:grid-cols-2">
          <div><p>{ARCHS[arch].summary}</p><p className="mt-2 font-semibold">Why (from your answers):</p><ul className="list-disc pl-5 text-muted">{rec.reasons.map((r) => <li key={r}>{r}</li>)}</ul>{rec.warnings.map((w) => <p key={w} className="mt-1 text-amber-500">{w}</p>)}
            {arch !== rec.id && <p className="mt-1 text-amber-500">You overrode the recommendation ({ARCHS[rec.id].name}). Make sure the team can operate this.</p>}</div>
          <div><p className="font-semibold">Pros</p><ul className="list-disc pl-5 text-muted">{ARCHS[arch].pros.map((x) => <li key={x}>{x}</li>)}</ul><p className="mt-1 font-semibold">Cons</p><ul className="list-disc pl-5 text-muted">{ARCHS[arch].cons.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
      </Card>

      <Card className="space-y-2"><h3 className="font-bold">High-level design (HLD): component diagram</h3><LayeredDiagram layers={archLayers(p, arch)} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted"><li>Clients talk to the app over HTTPS only.</li><li>All business rules and permission checks live on the server.</li><li>Slow work (email, reports, imports) goes to a queue so requests stay fast.</li><li>Data is backed up daily; restore is tested before launch.</li></ul></Card>

      <Card className="space-y-2"><h3 className="font-bold">Sequence diagram: {t.sequence.title}</h3><SequenceDiagram title={t.sequence.title} steps={t.sequence.steps} /></Card>

      <Card className="space-y-2"><h3 className="font-bold">Low-level design (LLD): module breakdown</h3>
        <div className="grid gap-2 text-sm md:grid-cols-2">{t.modules.map((m, i) => { const e = t.entities[i % t.entities.length]; const M = e.name.replace(/(^|_)(\w)/g, (_, __, c: string) => c.toUpperCase()); return (
          <div key={m} className="rounded-xl bg-panel2 p-3"><b>{m}</b><p className="text-xs text-muted">Controller: {M}Controller - Service: {M}Service - Policy: {M}Policy - Table: {e.name}</p></div>) })}</div></Card>

      <Card className="space-y-2"><h3 className="font-bold">Technology stack</h3>
        <div className="flex flex-wrap gap-2">{STACKS.filter((s) => s.platform.includes(t.platform)).map((s) => <Btn key={s.id} variant={stack.id === s.id ? 'primary' : 'ghost'} onClick={() => update({ stackId: s.id })}>{s.name}{stackRec.stack.id === s.id ? ' (recommended)' : ''}</Btn>)}</div>
        <div className="flex flex-wrap gap-1">{stack.parts.map((x) => <Badge key={x} tone="blue">{x}</Badge>)}</div>
        <p className="text-sm text-muted">{stack.reason}</p>
        {stack.family === 'other' && <p className="text-xs text-amber-500">Starter code generation is currently available for Laravel + React and Next.js + Prisma. This stack gets the file structure and docs only (planned).</p>}</Card>

      <Card className="space-y-2"><h3 className="font-bold">Security and tenant isolation design</h3>
        <div className="grid gap-3 text-sm md:grid-cols-2">{securityDesign(p).map((s) => <div key={s.title}><p className="font-semibold">{s.title}</p><ul className="list-disc pl-5 text-muted">{s.items.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</div></Card>

      <Card className="space-y-2"><h3 className="font-bold">Development roadmap and milestones</h3>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="text-xs text-muted"><th className="pb-1">Milestone</th><th className="pb-1">Person-weeks</th><th className="pb-1">Deliverables</th></tr></thead>
          <tbody>{road.milestones.map((m) => <tr key={m.name} className="border-t border-line align-top"><td className="py-1 pr-3">{m.name}</td><td className="pr-3">{m.weeks}</td><td className="text-xs text-muted">{m.deliverables.join(', ')}</td></tr>)}</tbody></table></div>
        <p className="text-sm">Total: <b>{road.personWeeks} person-weeks</b>, about <b>{road.calendarWeeks} calendar weeks</b> with your team size (parallel factor {road.teamFactor}).</p></Card>

      <Card className="space-y-3"><div className="flex items-center gap-2"><h3 className="font-bold">Cost and infrastructure estimate</h3><Badge tone="amber">ASSUMPTIONS - edit them</Badge></div>
        <p className="text-xs text-muted">Effort = rule-of-thumb weeks per module (complexity {t.complexity}). Rates and infrastructure prices below are placeholders, not quotes: replace them with your real numbers and current provider pricing.</p>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-1">Currency <input value={p.currency} onChange={(e) => update({ currency: e.target.value.slice(0, 4) })} className="w-16 rounded border border-line bg-bg px-2 py-1" aria-label="Currency" /></label>
          <label className="flex items-center gap-1">Rate per person-week <input type="number" min={0} value={p.weeklyRate} onChange={(e) => update({ weeklyRate: Math.max(0, +e.target.value) })} className="w-24 rounded border border-line bg-bg px-2 py-1" aria-label="Rate per person-week" /></label>
          <b>Development: {p.currency} {devCost.toLocaleString()}</b></div>
        <div className="grid gap-2 sm:grid-cols-2">{infra.map((x, i) => (<label key={x.label} className="flex items-center justify-between gap-2 rounded-lg bg-panel2 px-3 py-1.5 text-sm"><span>{x.label}</span>
          <input type="number" min={0} value={x.monthly} onChange={(e) => setInfra(i, Math.max(0, +e.target.value))} className="w-20 rounded border border-line bg-bg px-2 py-1" aria-label={`${x.label} monthly`} /></label>))}</div>
        <p className="text-sm">Infrastructure: <b>{p.currency} {infraTotal.toLocaleString()} / month</b> (~ {p.currency} {(infraTotal * 12).toLocaleString()} / year). Does not include maintenance time, third-party licences or taxes.</p></Card>
    </div>
  )
}
