import { useState } from 'react'
import { LiveFrame, Notes, Panel, RealBadge, Select, Slider, StepBar } from './common'
import { useL, useStepper } from './hooks'

const COLS = ['repeat(3, 1fr)', '1fr 2fr 1fr', '200px 1fr', 'repeat(auto-fit, minmax(110px, 1fr))', 'repeat(2, minmax(0, 1fr))'] as const
const FLOW = ['row', 'column', 'row dense'] as const
const HTML = `<div class="g">${Array.from({ length: 7 }, (_, i) => `<div class="c c${i}">${i + 1}</div>`).join('')}</div>`
const WIDTH = 420

export default function GridVisual() {
  const { L, lang } = useL()
  const [p, setP] = useState({ cols: 'repeat(3, 1fr)' as (typeof COLS)[number], gap: 10, flow: 'row' as (typeof FLOW)[number], span: 2 })
  const [tracks, setTracks] = useState<number[]>([])
  const [implicit, setImplicit] = useState(false)
  const stepper = useStepper(4)
  const n = stepper.step

  const decl = ['display: grid', `grid-template-columns: ${p.cols}`, `gap: ${p.gap}px`, `grid-column: span ${p.span}  /* on item 1 */`]
  const css = `body{margin:0;font:12px sans-serif}.g{${n >= 1 ? 'display:grid;' : ''}${n >= 2 ? `grid-template-columns:${p.cols};` : ''}${n >= 3 ? `gap:${p.gap}px;` : ''}${n >= 2 ? `grid-auto-flow:${p.flow};` : ''}background:#f1f5f9;border:0}` +
    '.c{background:#a7f3d0;padding:14px;text-align:center}' + (n >= 4 ? `.c0{grid-column:span ${p.span};background:#6ee7b7}` : '')
  const measure = (f: HTMLIFrameElement) => {
    const g = f.contentDocument?.querySelector('.g')
    if (!g || !f.contentWindow) return
    const t = f.contentWindow.getComputedStyle(g).gridTemplateColumns.split(/\s+/).filter((x) => x.endsWith('px')).map(parseFloat)
    setTracks(n >= 1 ? t : [])
    const explicit = p.cols.startsWith('repeat(3') ? 3 : p.cols.startsWith('repeat(2') ? 2 : p.cols.split(' ').length
    setImplicit(n >= 4 && !p.cols.includes('auto-fit') && p.span > explicit)
  }
  const lines: number[] = []
  if (tracks.length && n >= 2) { let x = 0; tracks.forEach((w, i) => { lines.push(x, x + w); x += w + (n >= 3 ? p.gap : 0); void i }) }

  const notes: string[] = []
  if (n === 0) notes.push(L('Without display: grid the divs are ordinary stacked blocks.', 'display: grid ke bina divs normal stacked blocks hain.'))
  if (implicit) notes.push(L(`Item 1 spans ${p.span} columns but the grid defines fewer, so the browser adds implicit tracks (look at the measured track list). On mobile this is the classic "stray column" bug: reset the span there.`, `Item 1 ${p.span} columns span karta hai par grid mein kam hain, isliye browser implicit tracks jodta hai (measured track list dekho). Mobile par ye "stray column" bug hota hai: wahan span reset karo.`))
  if (p.cols.includes('auto-fit')) notes.push(L('auto-fit with minmax(110px, 1fr) creates as many columns as fit: drag the container width in your practical task or change the gap to see the count change.', 'minmax(110px, 1fr) ke saath auto-fit jitne columns fit hon utne banata hai: gap badalkar column ki ginti badalte dekho.'))
  if (p.cols.startsWith('1fr 2fr')) notes.push(L('Columns are 1 : 2 : 1 of the free space, after the gaps are removed.', 'Columns free space ka 1 : 2 : 1 hain, gaps hatne ke baad.'))

  return (
    <Panel title={L('CSS Grid: tracks, gap and spans', 'CSS Grid: tracks, gap aur spans')} badge={<RealBadge lang={lang} />}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <div className="grid gap-1.5">
            <Select label="grid-template-columns" value={p.cols} options={COLS} onChange={(v) => setP({ ...p, cols: v })} />
            <Select label="grid-auto-flow" value={p.flow} options={FLOW} onChange={(v) => setP({ ...p, flow: v })} />
            <Slider label="gap" value={p.gap} min={0} max={30} onChange={(v) => setP({ ...p, gap: v })} />
            <Slider label={L('item 1 span', 'item 1 span')} value={p.span} min={1} max={4} unit="" onChange={(v) => setP({ ...p, span: v })} />
          </div>
          <pre className="overflow-x-auto rounded-xl bg-[#0b1026] p-2 font-mono text-xs text-slate-200">{`.g {\n${decl.slice(0, 3).map((d, i) => `  ${d};${i + 1 <= n ? '' : '  /* not applied yet */'}`).join('\n')}\n}\n.c0 {\n  ${decl[3]};${n >= 4 ? '' : '  /* not applied yet */'}\n}`}</pre>
        </div>
        <div className="min-w-0 space-y-2">
          <div className="overflow-x-auto"><div className="relative" style={{ width: WIDTH }}>
            <LiveFrame html={HTML} css={css} width={WIDTH} height={210} onFrame={measure} label="Grid preview" />
            <div className="pointer-events-none absolute inset-0" aria-hidden>{lines.map((x, i) => <div key={i} className="absolute top-0 h-full border-l border-dashed border-rose-500/80" style={{ left: x + 1 }} />)}</div>
          </div></div>
          <StepBar s={stepper} n={4} text={n === 0 ? L('press Next to apply one property at a time', 'ek ek property lagane ke liye Next dabao') : decl[n - 1].replace(/ {2}\/\*.*\*\//, '')} />
          <p className="text-xs text-muted">{L('Resolved column tracks from the browser', 'Browser ke resolved column tracks')}: <b className="text-fg">{tracks.length ? tracks.map((t) => `${Math.round(t * 10) / 10}px`).join('  ') : '-'}</b> ({tracks.length} {L('tracks', 'tracks')})</p>
        </div>
      </div>
      <Notes items={notes} title={L('What this means', 'Iska matlab')} />
    </Panel>
  )
}
