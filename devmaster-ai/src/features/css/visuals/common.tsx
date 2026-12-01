import { useRef, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { Badge, Btn, Card } from '../../../components/common/ui'
import type { Lang } from '../../../lib/i18n'
import { contrastRatio, meetsAA } from '../cssLogic'
import { buildCssDoc, effectiveBg, makeCtx, parseRgb } from '../cssRun'
import { useL, useStepper } from './hooks'

// The learner's / demo HTML + CSS rendered by the real browser engine. sandbox="allow-same-origin" and no allow-scripts:
// nothing inside can run code, but this page can read the frame's layout and computed styles.
export function LiveFrame({ html, css, width, height = 240, onFrame, label = 'Live preview' }: {
  html: string; css: string; width?: number; height?: number; onFrame?: (f: HTMLIFrameElement) => void; label?: string
}) {
  const ref = useRef<HTMLIFrameElement>(null)
  return (
    <iframe ref={ref} title={label} sandbox="allow-same-origin" srcDoc={buildCssDoc({ html, css })}
      onLoad={() => { if (ref.current) onFrame?.(ref.current) }}
      // An outline (not a border) so the frame's viewport width is EXACTLY the width shown: a border would take 2px off it and make
      // a query like (min-width: 900px) read "off" at 900px.
      style={{ width: width ? `${width}px` : '100%', height, outline: '1px solid var(--line)' }} className="max-w-none rounded-lg bg-white" />
  )
}

export function StepBar({ s, n, text }: { s: ReturnType<typeof useStepper>; n: number; text: string }) {
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <Btn onClick={s.toggle}>{s.playing ? <Pause size={15} /> : <Play size={15} />}{s.playing ? 'Pause' : 'Play'}</Btn>
        <Btn variant="ghost" onClick={() => s.go(s.step - 1)} disabled={s.step === 0}><ChevronLeft size={15} />Prev</Btn>
        <Btn variant="ghost" onClick={() => s.go(s.step + 1)} disabled={s.step >= n}>Next<ChevronRight size={15} /></Btn>
        <Btn variant="ghost" onClick={s.restart}><RotateCcw size={15} />Restart</Btn>
        <label className="flex items-center gap-2 text-xs">Speed
          <input type="range" min={0.5} max={3} step={0.5} value={s.speed} onChange={(e) => s.setSpeed(+e.target.value)} className="w-20 accent-brand" aria-label="Animation speed" />{s.speed}x</label>
      </div>
      <p className="text-xs text-muted" aria-live="polite">Step {s.step} / {n}{text ? ` - ${text}` : ''}</p>
    </div>
  )
}

export function Slider({ label, value, min, max, step = 1, onChange, unit = 'px' }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; unit?: string }) {
  return (
    <label className="flex items-center gap-2 text-xs"><span className="w-20 shrink-0">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="min-w-0 flex-1 accent-brand" aria-label={label} /><span className="w-14 text-right tabular-nums">{value}{unit}</span></label>
  )
}

export function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <label className="flex items-center gap-2 text-xs"><span className="w-28 shrink-0">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-2 py-1">{options.map((o) => <option key={o}>{o}</option>)}</select></label>
  )
}

export function Panel({ title, badge, children }: { title: string; badge?: ReactNode; children: ReactNode }) {
  return <Card className="space-y-3 p-3"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{title}</h3>{badge}</div>{children}</Card>
}

export const RealBadge = ({ lang }: { lang: Lang }) => <Badge tone="green">{lang === 'hi' ? 'Asli browser engine' : 'Real browser engine'}</Badge>

export function Notes({ items, title }: { items: string[]; title: string }) {
  if (!items.length) return null
  return (
    <div className="rounded-xl bg-amber-500/10 p-3 text-xs" aria-live="polite">
      <div className="mb-1 font-bold uppercase text-amber-500">{title}</div>
      <ul className="list-disc space-y-1 pl-4">{items.map((i) => <li key={i}>{i}</li>)}</ul>
    </div>
  )
}

// Computed values of the clicked element, read from the real engine, plus a real WCAG contrast ratio when colours are shown.
export function ComputedTable({ frame, el, props }: { frame: HTMLIFrameElement | null; el: Element | null; props: string[] }) {
  const { L } = useL()
  if (!frame || !el) return <p className="rounded-xl border border-dashed border-line p-3 text-xs text-muted">{L('Click an element in the preview to read its computed values.', 'Preview mein kisi element par click karke uski computed values padho.')}</p>
  const c = makeCtx(frame)
  const rows = props.map((p) => [p, c.cs(el, p)] as const)
  const fg = parseRgb(c.cs(el, 'color')), bg = effectiveBg(c, el)
  const ratio = props.includes('color') && fg ? contrastRatio([fg[0], fg[1], fg[2]], [bg[0], bg[1], bg[2]]) : null
  const r = el.getBoundingClientRect()
  return (
    <div className="space-y-2 rounded-xl bg-panel2 p-3 text-xs" aria-label="Computed values">
      <div className="font-semibold">&lt;{el.tagName.toLowerCase()}{el.className && typeof el.className === 'string' ? '.' + el.className.split(/\s+/).join('.') : ''}&gt; <span className="font-normal text-muted">{Math.round(r.width)} x {Math.round(r.height)} px</span></div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">{rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="break-all font-mono">{v || '(empty)'}</dd></div>)}</dl>
      {ratio !== null && <div>{L('Contrast', 'Contrast')}: <b>{ratio.toFixed(2)}:1</b> <Badge tone={meetsAA(ratio) ? 'green' : 'red'}>{meetsAA(ratio) ? 'AA pass' : 'AA fail'}</Badge></div>}
    </div>
  )
}

