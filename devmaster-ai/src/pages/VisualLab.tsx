import { lazy, Suspense, useEffect, useState } from 'react'
import { Box, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { FLOWS, REQUEST_NODES, type Flow } from '../data/visualDemos'
import { Badge, Btn, Card, CodeBlock, PageHeader, Spinner } from '../components/common/ui'
import { useApp } from '../lib/AppState'

const RequestScene = lazy(() => import('../components/visual-lab/RequestScene'))
// Keep SEQUENCE logic here without importing three.js eagerly
const SEQ_LEN = REQUEST_NODES.length * 2 - 1
const seqNode = (s: number) => (s < REQUEST_NODES.length ? s : 2 * (REQUEST_NODES.length - 1) - s)

function WebRequestDemo() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [loop, setLoop] = useState(true)
  const [selected, setSelected] = useState(0)
  const active = seqNode(step)
  const node = REQUEST_NODES[playing ? active : selected]
  const isResponse = step >= REQUEST_NODES.length
  const advance = () => setStep((s) => {
    if (s + 1 >= SEQ_LEN) { if (!loop) setPlaying(false); return loop ? 0 : s }
    return s + 1
  })
  const go = (s: number) => { setPlaying(false); setStep(Math.max(0, Math.min(SEQ_LEN - 1, s))); setSelected(seqNode(Math.max(0, Math.min(SEQ_LEN - 1, s)))) }

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <div className="space-y-3 xl:col-span-2">
        <div className="h-[420px] overflow-hidden rounded-2xl border border-line">
          <Suspense fallback={<Spinner label="Loading 3D scene…" />}>
            <RequestScene step={step} playing={playing} speed={speed} onAdvance={advance}
              selected={playing ? active : selected} onSelect={(i) => { setPlaying(false); setSelected(i) }} />
          </Suspense>
        </div>
        <Card className="flex flex-wrap items-center gap-2">
          <Btn onClick={() => setPlaying(!playing)}>{playing ? <Pause size={15} /> : <Play size={15} />}{playing ? 'Pause' : 'Play'}</Btn>
          <Btn variant="ghost" onClick={() => go(step - 1)} title="Previous step"><ChevronLeft size={15} />Prev</Btn>
          <Btn variant="ghost" onClick={() => go(step + 1)} title="Next step">Next<ChevronRight size={15} /></Btn>
          <Btn variant="ghost" onClick={() => { go(0); setPlaying(true) }}><RotateCcw size={15} />Restart</Btn>
          <label className="flex items-center gap-2 text-sm">Speed
            <input type="range" min={0.25} max={3} step={0.25} value={speed} onChange={(e) => setSpeed(+e.target.value)} className="accent-brand" />
            <span className="w-9 text-xs text-muted">{speed}x</span></label>
          <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} className="accent-brand" />Loop</label>
          <span className="ml-auto text-xs text-muted">Drag to rotate - scroll to zoom - click a box</span>
        </Card>
        <div className="flex flex-wrap gap-1">
          {REQUEST_NODES.map((n, i) => (
            <button key={n.id} onClick={() => { setSelected(i); go(i) }}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${active === i ? 'grad-bg text-white' : 'bg-panel2 text-muted hover:text-fg'}`}>{i + 1}. {n.title}</button>
          ))}
        </div>
      </div>
      <Card className="space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">{node.title}</h3>
          <Badge tone={isResponse ? 'green' : 'purple'}>{isResponse ? 'Response phase' : 'Request phase'}</Badge>
        </div>
        <p className="text-xs text-muted">Step {step + 1} of {SEQ_LEN} - packet at: {REQUEST_NODES[active].title}</p>
        <p>{node.text}</p>
        <div><h4 className="mb-1 text-xs font-bold uppercase text-muted">Request example</h4><CodeBlock code={node.request} /></div>
        <div><h4 className="mb-1 text-xs font-bold uppercase text-muted">Response example</h4><CodeBlock code={node.response} /></div>
        <p className="text-xs text-muted">Simplified teaching model: real requests also involve CDNs, load balancers and caching layers.</p>
      </Card>
    </div>
  )
}

function FlowDemo({ flow }: { flow: Flow }) {
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(false)
  // auto-advance, looping; cleaned up on unmount
  useEffect(() => {
    if (!auto) return
    const t = window.setInterval(() => setI((x) => (x + 1) % flow.steps.length), 1800)
    return () => clearInterval(t)
  }, [auto, flow.steps.length])
  const toggleAuto = () => setAuto(!auto)
  const s = flow.steps[i]
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <div className="flex flex-wrap items-center gap-2">
          {flow.steps.map((st, idx) => (
            <div key={st.title} className="flex items-center gap-2">
              <button onClick={() => setI(idx)} className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${idx === i ? 'grad-bg border-transparent text-white glow' : idx < i ? 'border-brand/50 bg-brand/10' : 'border-line bg-panel2 text-muted'}`}>{idx + 1}. {st.title}</button>
              {idx < flow.steps.length - 1 && <span className="text-muted">→</span>}
            </div>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <Btn variant="ghost" onClick={() => setI((i - 1 + flow.steps.length) % flow.steps.length)}><ChevronLeft size={15} />Prev</Btn>
          <Btn variant="ghost" onClick={() => setI((i + 1) % flow.steps.length)}>Next<ChevronRight size={15} /></Btn>
          <Btn onClick={toggleAuto}>{auto ? <Pause size={15} /> : <Play size={15} />}{auto ? 'Stop' : 'Auto-play'}</Btn>
        </div>
      </Card>
      <Card className="space-y-2 text-sm">
        <Badge tone="amber">2D diagram - 3D version planned</Badge>
        <h3 className="text-lg font-bold">{s.title}</h3>
        <p>{s.text}</p>
        {s.detail && <CodeBlock code={s.detail} />}
      </Card>
    </div>
  )
}

export default function VisualLab() {
  const [demo, setDemo] = useState('web')
  const { log } = useApp()
  const flow = FLOWS.find((f) => f.id === demo)
  const choose = (id: string, name: string) => { setDemo(id); log(`Opened visual demo: ${name}`) }
  return (
    <>
      <PageHeader title="3D Tech Visual Lab" icon={Box} subtitle="See how real technical workflows move through a system" />
      <div className="mb-4 flex flex-wrap gap-2">
        <Btn variant={demo === 'web' ? 'primary' : 'ghost'} onClick={() => choose('web', 'How a Website Request Works')}>How a Website Request Works (3D)</Btn>
        {FLOWS.map((f) => <Btn key={f.id} variant={demo === f.id ? 'primary' : 'ghost'} onClick={() => choose(f.id, f.name)}>{f.name}</Btn>)}
      </div>
      {flow ? <FlowDemo key={flow.id} flow={flow} /> : <WebRequestDemo />}
    </>
  )
}
