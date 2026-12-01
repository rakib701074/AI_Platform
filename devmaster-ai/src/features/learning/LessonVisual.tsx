import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { buildSequence } from '../../lib/sequence'
import { Badge, Btn, Card, CodeBlock, Spinner } from '../../components/common/ui'
import type { Scene } from './courseTypes'

const FlowScene = lazy(() => import('../../components/visual-lab/FlowScene'))

// 3D view, 2D diagram and the "How it works" panel, all driven by ONE shared step/selection state.
export interface VisualFocus { node: number; nonce: number }

export default function LessonVisual({ scene, focus, onNodeChange }: { scene: Scene; focus?: VisualFocus; onNodeChange?: (node: number) => void }) {
  const n = scene.nodes.length
  const seq = useMemo(() => buildSequence(n, scene.mode), [n, scene.mode])
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [selected, setSelected] = useState(0)

  const active = seq[step]
  const shown = playing ? active : selected
  const node = scene.nodes[shown]
  const responseFrom = scene.mode === 'roundtrip' ? n : undefined
  const isResponse = responseFrom !== undefined && step >= responseFrom

  const goStep = (s: number) => {
    const c = Math.max(0, Math.min(seq.length - 1, s))
    setPlaying(false); setStep(c); setSelected(seq[c])
  }
  // Clicking a node (in 3D or in the diagram) pauses and jumps to its first visit.
  const pick = (i: number) => { setPlaying(false); setSelected(i); setStep(seq.indexOf(i)) }
  const advance = () => setStep((s) => (s + 1 >= seq.length ? 0 : s + 1))
  // A theory step (outside this component) can ask the visual to jump to a node: same effect as clicking it.
  useEffect(() => { if (focus && focus.node >= 0 && focus.node < n) { setPlaying(false); setSelected(focus.node); setStep(seq.indexOf(focus.node)) } }, [focus?.nonce]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { onNodeChange?.(shown) }, [shown]) // eslint-disable-line react-hooks/exhaustive-deps
  const togglePlay = () => { if (playing) setSelected(active); setPlaying(!playing) }

  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold">3D View <span className="text-xs font-normal text-muted">- {scene.title}</span></h3>
          <Badge tone={isResponse ? 'green' : 'purple'}>{isResponse ? 'Response' : scene.mode === 'roundtrip' ? 'Request' : 'Flow'}</Badge>
        </div>
        <div className="h-[300px] overflow-hidden rounded-xl border border-line md:h-[340px]">
          <Suspense fallback={<Spinner label="Loading 3D…" />}>
            <FlowScene nodes={scene.nodes} sequence={seq} responseFrom={responseFrom} step={step} playing={playing} speed={speed}
              onAdvance={advance} selected={shown} onSelect={pick} />
          </Suspense>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Btn onClick={togglePlay}>{playing ? <Pause size={15} /> : <Play size={15} />}{playing ? 'Pause' : 'Play'}</Btn>
          <Btn variant="ghost" onClick={() => goStep(step - 1)} disabled={step === 0} title="Previous step"><ChevronLeft size={15} />Prev</Btn>
          <Btn variant="ghost" onClick={() => goStep(step + 1)} disabled={step >= seq.length - 1} title="Next step">Next<ChevronRight size={15} /></Btn>
          <Btn variant="ghost" onClick={() => goStep(0)}><RotateCcw size={15} />Restart</Btn>
          <label className="flex items-center gap-2 text-xs">Speed
            <input type="range" min={0.25} max={3} step={0.25} value={speed} onChange={(e) => setSpeed(+e.target.value)} className="w-24 accent-brand" aria-label="Animation speed" />{speed}x</label>
        </div>
        <p className="text-xs text-muted">Step {step + 1} of {seq.length} - {scene.caption} Drag to rotate, scroll to zoom, click a box.</p>
      </Card>

      <Card className="p-3">
        <h3 className="mb-2 font-bold">Diagram <span className="text-xs font-normal text-muted">- same step as the 3D view</span></h3>
        <div className="flex flex-wrap items-center gap-1.5">
          {scene.nodes.map((nd, i) => (
            <div key={nd.id} className="flex items-center gap-1.5">
              <button onClick={() => pick(i)} aria-pressed={shown === i}
                className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${active === i ? 'grad-bg border-transparent text-white glow' : shown === i ? 'border-brand bg-brand/15' : 'border-line bg-panel2 text-muted hover:text-fg'}`}>
                <span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: nd.color }} />{nd.title}
              </button>
              {i < n - 1 && <ArrowRight size={13} className="shrink-0 text-muted" />}
            </div>
          ))}
        </div>
        {scene.mode === 'roundtrip' && <p className="mt-2 flex items-center gap-1 text-xs text-muted"><ArrowDown size={12} className="rotate-90" />Response travels back in reverse order after the last node.</p>}
      </Card>

      <Card className="space-y-3 p-3 text-sm">
        <div className="flex items-center justify-between"><h3 className="font-bold">How It Works: {node.title}</h3><Badge tone="blue">{shown + 1}/{n}</Badge></div>
        <div><span className="text-xs font-bold uppercase text-muted">Purpose</span><p>{node.purpose}</p></div>
        <div><span className="text-xs font-bold uppercase text-muted">Actual working</span><p>{node.working}</p></div>
        {node.fails && <div><span className="text-xs font-bold uppercase text-rose-500">If it fails</span><p>{node.fails}</p></div>}
        <div><span className="mb-1 block text-xs font-bold uppercase text-muted">Related code</span><CodeBlock code={node.code} lang={node.lang} /></div>
      </Card>
    </div>
  )
}
