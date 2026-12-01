import { lazy, Suspense, useMemo, useState, type ReactNode } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Badge, Btn, Card, CodeBlock } from '../../../components/common/ui'
import LessonVisual from '../../learning/LessonVisual'
import { toScene } from '../../html/helpers'
import { Panel, Select, StepBar } from '../../css/visuals/common'
import { useL, useStepper, type LFn } from '../../css/visuals/hooks'
import { runSandbox } from '../sandbox'
import { splitFiles } from '../sandboxDoc'
import { closureCode, closureModel, domCode, domModel, loopCode, loopModel, memoryCode, memoryModel, modulesModel, modulesSource, pathFromHtml, promiseCode, promiseModel, stackCode, stackLines, stackModel, MemoryError, type Link } from '../visualLogic'
import type { JsVisual, LoopStep, StackNode } from '../types'

const StackScene = lazy(() => import('./StackScene'))

// "Predicted" = what this lab's model says. "Real" = the console output of the same program actually run in the sandbox.
function Compare({ predicted, code, modules, L }: { predicted: string[]; code: string; modules?: boolean; L: LFn }) {
  const [real, setReal] = useState<{ lines: string[]; for: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const key = predicted.join('\n') + '\u0000' + code
  const run = async () => {
    setBusy(true)
    const r = await runSandbox({ html: '', css: '', js: code }, { modules, settleMs: 150 })
    setReal({ lines: r.logs.map((l) => l.t), for: key }); setBusy(false)
  }
  const fresh = real && real.for === key
  const match = fresh && real.lines.join('\n') === predicted.join('\n')
  return (
    <div className="space-y-2 rounded-xl border border-line bg-bg p-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Btn onClick={run} disabled={busy}>{busy ? '…' : L('Run it for real', 'Asli mein run karo')}</Btn>
        <Badge tone="blue">{L('Runs in the sandbox, not simulated', 'Sandbox mein chalta hai, simulation nahi')}</Badge>
        {fresh && <Badge tone={match ? 'green' : 'red'}>{match ? L('Prediction matches the real run', 'Prediction asli run se match karti hai') : L('MISMATCH between model and runtime', 'Model aur runtime mein MISMATCH')}</Badge>}
        {real && !fresh && <Badge tone="amber">{L('Scenario changed: run again', 'Scenario badla: dobara run karo')}</Badge>}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div><div className="text-xs font-bold uppercase text-muted">{L('Predicted by the model', 'Model ki prediction')}</div><pre className="whitespace-pre-wrap rounded-lg bg-panel2 p-2 font-mono text-xs">{predicted.join('\n') || '(nothing)'}</pre></div>
        <div><div className="text-xs font-bold uppercase text-muted">{L('Real console output', 'Asli console output')}</div><pre className="whitespace-pre-wrap rounded-lg bg-[#0b1026] p-2 font-mono text-xs text-slate-200">{real ? real.lines.join('\n') || '(no output)' : L('Press "Run it for real"', '"Asli mein run karo" dabao')}</pre></div>
      </div>
      <details><summary className="cursor-pointer text-xs text-brand">{L('Show the JavaScript that is run', 'Jo JavaScript chalta hai wo dekho')}</summary><CodeBlock code={code} lang="js" /></details>
    </div>
  )
}

function Cols({ cols }: { cols: { title: string; items: string[]; tone: string }[] }) {
  return <div className="grid gap-2 sm:grid-cols-3">{cols.map((c) => (
    <div key={c.title} className="min-h-24 rounded-xl border border-line p-2"><div className="mb-1 text-xs font-bold uppercase text-muted">{c.title}</div>
      <ul className="space-y-1 text-xs">{c.items.length ? c.items.map((x, i) => <li key={i} className={`rounded px-2 py-1 ${c.tone}`}>{x}</li>) : <li className="text-muted">-</li>}</ul></div>))}</div>
}

// ---------- event loop ----------------------------------------------------------------------------------------------------
const STEP_TYPES: LoopStep['type'][] = ['sync', 'timeout', 'promise', 'microtask']
function EventLoopLab({ initial, L }: { initial: LoopStep[]; L: LFn }) {
  const [steps, setSteps] = useState(initial)
  const [type, setType] = useState<LoopStep['type']>('sync')
  const [label, setLabel] = useState('X')
  const [delay, setDelay] = useState(0)
  const model = useMemo(() => loopModel(steps), [steps])
  const s = useStepper(model.length, 1000)
  const shown = model.slice(0, s.step)
  return (
    <Panel title={L('Event loop: who runs first?', 'Event loop: pehle kaun chalta hai?')} badge={<Badge tone="blue">{L('model vs real run', 'model vs asli run')}</Badge>}>
      <ul className="space-y-1 text-sm">{steps.map((x, i) => (
        <li key={i} className="flex items-center justify-between gap-2 rounded-lg bg-panel2 px-2 py-1"><code className="text-xs">{x.type}{x.type === 'timeout' ? `(${x.delay ?? 0}ms)` : ''}: {x.label}</code>
          <button aria-label="Remove step" onClick={() => setSteps(steps.filter((_, j) => j !== i))} className="text-muted hover:text-rose-500"><Trash2 size={14} /></button></li>))}</ul>
      <div className="flex flex-wrap items-end gap-2 text-xs">
        <Select label={L('Add', 'Jodo')} value={type} options={STEP_TYPES} onChange={setType} />
        <input value={label} maxLength={8} onChange={(e) => setLabel(e.target.value.replace(/[^A-Za-z0-9_-]/g, ''))} aria-label="Label" className="w-20 rounded-lg border border-line bg-bg px-2 py-1" />
        {type === 'timeout' && <input type="number" min={0} max={2000} value={delay} onChange={(e) => setDelay(Math.max(0, +e.target.value))} aria-label="Timer delay in ms" className="w-20 rounded-lg border border-line bg-bg px-2 py-1" />}
        <Btn variant="ghost" disabled={!label || steps.length >= 8} onClick={() => setSteps([...steps, { type, label, delay: type === 'timeout' ? delay : undefined }])}><Plus size={14} />{L('Add step', 'Step jodo')}</Btn>
      </div>
      <StepBar s={s} n={model.length} text={shown.length ? `${shown[shown.length - 1].phase}: ${shown[shown.length - 1].label}` : ''} />
      <Cols cols={[
        { title: L('1. Call stack (sync code)', '1. Call stack (sync code)'), items: shown.filter((e) => e.phase === 'sync').map((e) => e.label), tone: 'bg-brand/15' },
        { title: L('2. Microtasks (promises)', '2. Microtasks (promises)'), items: shown.filter((e) => e.phase === 'microtask').map((e) => e.label), tone: 'bg-emerald-500/15' },
        { title: L('3. Macrotasks (timers)', '3. Macrotasks (timers)'), items: shown.filter((e) => e.phase === 'macrotask').map((e) => e.label), tone: 'bg-amber-500/15' },
      ]} />
      <Compare L={L} predicted={model.map((e) => e.label)} code={loopCode(steps)} />
    </Panel>
  )
}

// ---------- call stack (3D) ----------------------------------------------------------------------------------------------
function StackLab({ tree, L }: { tree: StackNode; L: LFn }) {
  const m = useMemo(() => stackModel(tree), [tree])
  const s = useStepper(m.events.length, 900)
  const live: string[] = []
  m.events.slice(0, s.step).forEach((e) => { if (e.type === 'enter') live.push(e.name); else live.pop() })
  const last = m.events[s.step - 1]
  return (
    <Panel title={L('Call stack in 3D', 'Call stack 3D mein')} badge={<Badge tone="purple">3D: {L('depth = stack height', 'depth = stack ki unchaai')}</Badge>}>
      <div className="h-64 overflow-hidden rounded-xl border border-line"><Suspense fallback={<p className="p-4 text-sm text-muted">Loading 3D…</p>}><StackScene frames={live} /></Suspense></div>
      <StepBar s={s} n={m.events.length} text={last ? `${last.type} ${last.name} (depth ${last.depth})` : ''} />
      <p className="text-xs text-muted">{L('Each box is a function call that has started and not finished. The top box is the one running now. A function can only finish after everything it called has finished.', 'Har box ek function call hai jo shuru hua par khatam nahi hua. Sabse upar wala box abhi chal raha hai. Function tabhi khatam hota hai jab usne jo call kiye wo khatam ho jayein.')}</p>
      <Compare L={L} predicted={stackLines(tree)} code={stackCode(tree)} />
    </Panel>
  )
}

// ---------- memory / references ------------------------------------------------------------------------------------------
function MemoryLab({ ops: initial, L }: { ops: string[]; L: LFn }) {
  const [text, setText] = useState(initial.join('\n'))
  const ops = text.split('\n').map((x) => x.trim()).filter(Boolean)
  const res = useMemo(() => { try { return { ok: memoryModel(ops) } } catch (e) { return { err: e instanceof MemoryError ? e.message : String(e) } } }, [text]) // eslint-disable-line react-hooks/exhaustive-deps
  const n = res.ok?.steps.length ?? 0
  const s = useStepper(n, 1200)
  const cur = res.ok && s.step > 0 ? res.ok.steps[s.step - 1] : null
  return (
    <Panel title={L('Variables, values and references', 'Variables, values aur references')} badge={<Badge tone="blue">{L('your statements run for real too', 'aapke statements asli mein bhi chalte hain')}</Badge>}>
      <label className="block text-xs font-bold uppercase text-muted" htmlFor="mem-ops">{L('Statements (one per line, safe subset)', 'Statements (har line mein ek, safe subset)')}</label>
      <textarea id="mem-ops" value={text} onChange={(e) => setText(e.target.value)} rows={5} spellCheck={false} className="w-full rounded-xl border border-line bg-[#0b1026] p-2 font-mono text-xs text-slate-200" />
      {res.err && <p role="alert" className="rounded-lg bg-rose-500/10 p-2 text-xs text-rose-500">{res.err}</p>}
      {res.ok && <>
        <StepBar s={s} n={n} text={cur?.op ?? ''} />
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-line p-2"><div className="mb-1 text-xs font-bold uppercase text-muted">{L('Stack (variables)', 'Stack (variables)')}</div>
            <ul className="space-y-1 font-mono text-xs">{Object.entries(cur?.vars ?? {}).map(([k, v]) => <li key={k} className="rounded bg-brand/10 px-2 py-1">{k} = {v}</li>)}</ul></div>
          <div className="rounded-xl border border-line p-2"><div className="mb-1 text-xs font-bold uppercase text-muted">{L('Heap (objects)', 'Heap (objects)')}</div>
            <ul className="space-y-1 font-mono text-xs">{(cur?.heap ?? []).map((h) => <li key={h.id} className="rounded bg-amber-500/10 px-2 py-1">#{h.id} {h.json}</li>)}</ul></div>
        </div>
        {cur && <p className="text-xs text-muted" aria-live="polite">{cur.note}</p>}
        <Compare L={L} predicted={[res.ok.finalJson]} code={memoryCode(ops)} />
      </>}
    </Panel>
  )
}

// ---------- closures -----------------------------------------------------------------------------------------------------
function ClosureLab({ L }: { L: LFn }) {
  const [ops, setOps] = useState(['make a', 'make b', 'call a', 'call a', 'call b'])
  const m = useMemo(() => closureModel(ops), [ops])
  const last = m.scopes[m.scopes.length - 1] ?? {}
  const add = (o: string) => setOps((x) => (x.length < 12 ? [...x, o] : x))
  return (
    <Panel title={L('Closures: every counter keeps its own scope', 'Closures: har counter ka apna scope')} badge={<Badge tone="blue">{L('model vs real run', 'model vs asli run')}</Badge>}>
      <div className="flex flex-wrap gap-1">{['make a', 'make b', 'call a', 'call b', 'reset a', 'reset b'].map((o) => <Btn key={o} variant="ghost" onClick={() => add(o)}>{o}</Btn>)}<Btn variant="ghost" onClick={() => setOps([])}>{L('Clear', 'Saaf karo')}</Btn></div>
      <ol className="flex flex-wrap gap-1 text-xs">{ops.map((o, i) => <li key={i} className="rounded bg-panel2 px-2 py-1 font-mono">{o}</li>)}</ol>
      <div className="grid gap-2 sm:grid-cols-2">{Object.entries(last).map(([k, v]) => <div key={k} className="rounded-xl border border-line p-2 text-sm"><b>{k}</b> {L('scope', 'scope')}: <code>count = {v}</code></div>)}</div>
      <Compare L={L} predicted={m.lines} code={closureCode(ops)} />
    </Panel>
  )
}

// ---------- DOM events ---------------------------------------------------------------------------------------------------
function DomLab({ html, L }: { html: string; L: LFn }) {
  const ids = useMemo(() => [...html.matchAll(/id="([^"]+)"/g)].map((x) => x[1]), [html])
  const [target, setTarget] = useState(ids[ids.length - 1])
  const [stop, setStop] = useState('none')
  const path = useMemo(() => pathFromHtml(html, target), [html, target])
  const stopAt = stop === 'none' || !path.includes(stop) ? undefined : stop
  const order = domModel(path, stopAt)
  const s = useStepper(order.length, 800)
  const code = `document.body.innerHTML = ${JSON.stringify(html)}\n${domCode(path, stopAt)}`
  return (
    <Panel title={L('Event propagation: capture, target, bubble', 'Event propagation: capture, target, bubble')} badge={<Badge tone="blue">{L('real DOM in the sandbox', 'sandbox ka asli DOM')}</Badge>}>
      <CodeBlock code={html} lang="html" />
      <div className="grid gap-2 sm:grid-cols-2"><Select label={L('Click this', 'Ispar click')} value={target} options={ids} onChange={(v) => { setTarget(v); setStop('none') }} />
        <Select label="stopPropagation" value={stop} options={['none', ...path]} onChange={setStop} /></div>
      <StepBar s={s} n={order.length} text={order[s.step - 1] ?? ''} />
      <ol className="flex flex-wrap gap-1 text-xs">{order.map((o, i) => <li key={i} className={`rounded px-2 py-1 font-mono ${i < s.step ? (o.startsWith('capture') ? 'bg-brand/20' : 'bg-emerald-500/20') : 'bg-panel2 text-muted'}`}>{i + 1}. {o}</li>)}</ol>
      <Compare L={L} predicted={order} code={code} />
    </Panel>
  )
}

// ---------- promises -----------------------------------------------------------------------------------------------------
function PromiseLab({ L }: { L: LFn }) {
  const [start, setStart] = useState<'resolve' | 'reject'>('resolve')
  const [chain, setChain] = useState<Link[]>([{ kind: 'then', label: 'A' }, { kind: 'thenThrow', label: 'B' }, { kind: 'then', label: 'C' }, { kind: 'catch', label: 'D' }, { kind: 'finally', label: 'E' }])
  const m = useMemo(() => promiseModel(start, chain), [start, chain])
  const add = (kind: Link['kind']) => setChain((c) => (c.length < 8 ? [...c, { kind, label: String.fromCharCode(65 + c.length) }] : c))
  return (
    <Panel title={L('Promise lifecycle: pending, fulfilled, rejected', 'Promise lifecycle: pending, fulfilled, rejected')} badge={<Badge tone="blue">{L('model vs real run', 'model vs asli run')}</Badge>}>
      <div className="flex flex-wrap gap-1 text-xs"><Select label={L('Starts as', 'Shuru')} value={start} options={['resolve', 'reject'] as const} onChange={setStart} />
        {(['then', 'thenThrow', 'catch', 'finally'] as const).map((k) => <Btn key={k} variant="ghost" onClick={() => add(k)}>+ {k}</Btn>)}<Btn variant="ghost" onClick={() => setChain([])}>{L('Clear', 'Saaf karo')}</Btn></div>
      <ol className="flex flex-wrap items-center gap-1 text-xs"><li className={`rounded px-2 py-1 ${start === 'resolve' ? 'bg-emerald-500/20' : 'bg-rose-500/20'}`}>Promise.{start}()</li>
        {m.states.map((x, i) => <li key={i} className={`rounded px-2 py-1 ${x.ran ? '' : 'opacity-50'} ${x.state === 'fulfilled' ? 'bg-emerald-500/20' : 'bg-rose-500/20'}`}>→ .{chain[i].kind}({x.label}) {x.ran ? '' : L('(skipped)', '(skip hua)')} = {x.state}</li>)}</ol>
      <Compare L={L} predicted={m.order} code={promiseCode(start, chain)} />
    </Panel>
  )
}

// ---------- modules ------------------------------------------------------------------------------------------------------
function ModulesLab({ files, L }: { files: Record<string, string>; L: LFn }) {
  const [src, setSrc] = useState(modulesSource(files))
  const parsed = useMemo(() => splitFiles(src), [src])
  const order = useMemo(() => modulesModel(parsed), [parsed])
  return (
    <Panel title={L('Module dependency flow', 'Module dependency flow')} badge={<Badge tone="blue">{L('real ES modules in the sandbox', 'sandbox mein asli ES modules')}</Badge>}>
      <textarea value={src} onChange={(e) => setSrc(e.target.value)} rows={10} spellCheck={false} aria-label="Module files" className="w-full rounded-xl border border-line bg-[#0b1026] p-2 font-mono text-xs text-slate-200" />
      <p className="text-xs text-muted">{L('A line "//// file: name.js" starts a new file. main.js is the entry. A module runs once, after all modules it imports.', '"//// file: name.js" wali line naya file shuru karti hai. main.js entry hai. Module ek hi baar chalta hai, apne imports ke baad.')}</p>
      <ol className="flex flex-wrap items-center gap-1 text-xs">{order.map((n, i) => <li key={n} className="flex items-center gap-1"><span className="rounded bg-brand/15 px-2 py-1 font-mono">{i + 1}. {n}</span>{i < order.length - 1 && '→'}</li>)}</ol>
      <Compare L={L} predicted={order.map((n) => `LOAD ${n}`)} code={src} modules />
    </Panel>
  )
}

export default function JsVisualView({ visual }: { visual: JsVisual }): ReactNode {
  const { lang, L } = useL()
  return (
    <div className="space-y-4">
      <Card className="p-3 text-sm">{visual.caption[lang]}</Card>
      {visual.kind === 'process' && <LessonVisual scene={toScene(visual.scene, lang)} />}
      {visual.kind === 'memory' && <MemoryLab ops={visual.ops} L={L} />}
      {visual.kind === 'stack' && <StackLab tree={visual.tree} L={L} />}
      {visual.kind === 'eventloop' && <EventLoopLab initial={visual.steps} L={L} />}
      {visual.kind === 'closure' && <ClosureLab L={L} />}
      {visual.kind === 'dom' && <DomLab html={visual.html} L={L} />}
      {visual.kind === 'promise' && <PromiseLab L={L} />}
      {visual.kind === 'modules' && <ModulesLab files={visual.files} L={L} />}
    </div>
  )
}
