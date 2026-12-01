import { useState } from 'react'
import { CheckCircle2, Trash2 } from 'lucide-react'
import { Accordion, Badge, Btn, Card, CodeBlock, ProgressBar } from '../../../components/common/ui'
import { gitFlow, slices, type Slice } from '../codegen'
import type { Issue, Project, TaskStatus, Updater } from '../types'

const NEXT: Record<TaskStatus, TaskStatus> = { todo: 'doing', doing: 'done', done: 'todo' }
const TONE = { todo: 'gray', doing: 'amber', done: 'green' } as const

export const sliceVerified = (p: Project, s: Slice) =>
  s.tasks.every((t) => p.taskStatus[t.id] === 'done') && s.verify.every((_, i) => p.sliceChecks[s.id]?.[i])

export default function TasksTab({ p, update }: { p: Project; update: Updater }) {
  const sl = slices(p)
  const [title, setTitle] = useState('')
  const [sev, setSev] = useState<Issue['severity']>('medium')
  const totalTasks = sl.reduce((a, s) => a + s.tasks.length, 0)
  const doneTasks = sl.reduce((a, s) => a + s.tasks.filter((t) => p.taskStatus[t.id] === 'done').length, 0)
  const verified = sl.filter((s) => sliceVerified(p, s)).length
  const firstOpen = sl.find((s) => !sliceVerified(p, s))

  const setTask = (id: string) => update((cur) => ({ taskStatus: { ...cur.taskStatus, [id]: NEXT[cur.taskStatus[id] ?? 'todo'] } }))
  const setCheck = (s: Slice, i: number, v: boolean) => update((cur) => ({ sliceChecks: { ...cur.sliceChecks, [s.id]: s.verify.map((_, j) => (j === i ? v : !!cur.sliceChecks[s.id]?.[j])) } }))
  const addIssue = () => { if (!title.trim()) return; update((cur) => ({ issues: [{ id: crypto.randomUUID(), title: title.trim(), severity: sev, status: 'open', at: Date.now() }, ...cur.issues] })); setTitle('') }

  return (
    <div className="space-y-4">
      <Card className="space-y-2"><h3 className="font-bold">Progress: one verified vertical slice at a time</h3>
        <ProgressBar value={(doneTasks / Math.max(1, totalTasks)) * 100} />
        <p className="text-sm text-muted">{doneTasks}/{totalTasks} tasks done - {verified}/{sl.length} slices verified. A slice counts as verified only when all its tasks are done AND every verification step is ticked.</p>
        {firstOpen && <p className="text-sm">Next slice: <b>{firstOpen.title}</b></p>}</Card>
      <div className="space-y-2">{sl.map((s) => {
        const v = sliceVerified(p, s)
        return (<Accordion key={s.id} defaultOpen={s === firstOpen} title={<span className="flex items-center gap-2">{v && <CheckCircle2 size={16} className="text-emerald-500" />}{s.title}</span>} right={<Badge tone={v ? 'green' : 'gray'}>{v ? 'Verified' : 'Open'}</Badge>}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 text-sm lg:grid-cols-2">
            <div><p className="mb-1 font-semibold">Tasks (click status to change)</p><ul className="space-y-1">{s.tasks.map((t) => { const st = p.taskStatus[t.id] ?? 'todo'; return (
              <li key={t.id} className="flex items-center justify-between gap-2 rounded-lg bg-panel2 px-3 py-1.5"><span>{t.title}</span><button onClick={() => setTask(t.id)} aria-label={`${t.title}: ${st}`}><Badge tone={TONE[st]}>{st}</Badge></button></li>) })}</ul></div>
            <div><p className="mb-1 font-semibold">Verification checklist</p><ul className="space-y-1">{s.verify.map((x, i) => <li key={x}><label className="flex items-start gap-2"><input type="checkbox" className="mt-1 accent-brand" checked={!!p.sliceChecks[s.id]?.[i]} onChange={(e) => setCheck(s, i, e.target.checked)} />{x}</label></li>)}</ul>
              <p className="mt-2 text-xs text-muted">Run: {s.cmds.map((c) => <code key={c} className="mr-2 rounded bg-panel2 px-1">{c}</code>)}</p></div>
            <div className="lg:col-span-2"><p className="mb-1 font-semibold">Git workflow for this slice</p><CodeBlock code={gitFlow(s).join('\n')} lang="bash" /></div>
          </div></Accordion>) })}</div>

      <Card className="space-y-3"><h3 className="font-bold">Issue tracker</h3>
        <div className="flex flex-wrap gap-2"><input value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addIssue()} placeholder="Describe the issue…" aria-label="New issue title" className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-brand" />
          <select value={sev} onChange={(e) => setSev(e.target.value as Issue['severity'])} aria-label="Severity" className="rounded-lg border border-line bg-panel px-2 py-2 text-sm"><option>low</option><option>medium</option><option>high</option></select>
          <Btn onClick={addIssue} disabled={!title.trim()}>Add issue</Btn></div>
        {p.issues.length === 0 ? <p className="text-sm text-muted">No issues logged yet.</p> : (
          <ul className="space-y-1 text-sm">{p.issues.map((i) => (<li key={i.id} className="flex items-center justify-between gap-2 rounded-lg bg-panel2 px-3 py-1.5">
            <span className={i.status === 'fixed' ? 'text-muted line-through' : ''}>{i.title} <Badge tone={i.severity === 'high' ? 'red' : i.severity === 'medium' ? 'amber' : 'gray'}>{i.severity}</Badge></span>
            <span className="flex gap-1"><Btn variant="ghost" onClick={() => update((cur) => ({ issues: cur.issues.map((x) => (x.id === i.id ? { ...x, status: x.status === 'open' ? 'fixed' : 'open' } : x)) }))}>{i.status === 'open' ? 'Mark fixed' : 'Reopen'}</Btn>
              <button aria-label="Delete issue" onClick={() => update((cur) => ({ issues: cur.issues.filter((x) => x.id !== i.id) }))} className="rounded p-1 text-muted hover:text-rose-500"><Trash2 size={14} /></button></span></li>))}</ul>)}
      </Card>
      <Card className="space-y-2"><h3 className="font-bold">Project notes</h3><textarea value={p.notes} onChange={(e) => update({ notes: e.target.value })} rows={4} aria-label="Project notes" className="w-full rounded-xl border border-line bg-bg p-3 text-sm outline-none focus:border-brand" placeholder="Decisions, client feedback, links…" /></Card>
    </div>
  )
}
