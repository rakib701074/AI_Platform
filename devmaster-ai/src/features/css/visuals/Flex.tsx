import { useState } from 'react'
import { LiveFrame, Notes, Panel, RealBadge, Select, Slider, StepBar } from './common'
import { useL, useStepper } from './hooks'

const DIRS = ['row', 'row-reverse', 'column', 'column-reverse'] as const
const JUST = ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'] as const
const ALIGN = ['stretch', 'flex-start', 'center', 'flex-end', 'baseline'] as const
const WRAP = ['nowrap', 'wrap'] as const
const ITEMS = [[60, 40], [90, 70], [50, 50], [110, 90], [70, 40]] as const
const HTML = `<div class="c">${ITEMS.map((_, i) => `<div class="i i${i}">${i + 1}</div>`).join('')}</div>`
interface Meas { free: number; lines: number; cross: number; contentCross: number }

export default function FlexVisual() {
  const { L, lang } = useL()
  const [p, setP] = useState({ dir: 'row' as (typeof DIRS)[number], just: 'flex-start' as (typeof JUST)[number], align: 'stretch' as (typeof ALIGN)[number], wrap: 'nowrap' as (typeof WRAP)[number], gap: 8, tall: false, grow: false, width: 420 })
  const [m, setM] = useState<Meas | null>(null)
  const stepper = useStepper(6)
  const n = stepper.step
  const isRow = p.dir.startsWith('row')

  const decl = ['display: flex', `flex-direction: ${p.dir}`, `justify-content: ${p.just}`, `align-items: ${p.align}`, `flex-wrap: ${p.wrap}`, `gap: ${p.gap}px`]
  const css = `body{margin:0;font:12px sans-serif}.c{${decl.slice(0, n).join(';')};${p.tall ? 'height:170px;' : ''}background:#f1f5f9;border:1px dashed #94a3b8}` +
    ITEMS.map(([w, h], i) => `.i${i}{width:${w}px;height:${h}px;background:#93c5fd;display:grid;place-items:center;${p.grow && i === 1 ? 'flex-grow:1;' : ''}}`).join('')
  const measure = (f: HTMLIFrameElement) => {
    const doc = f.contentDocument
    const c = doc?.querySelector('.c') as HTMLElement | null
    if (!doc || !c) return
    const items = [...c.children] as HTMLElement[]
    const r = items.map((e) => e.getBoundingClientRect())
    const cr = c.getBoundingClientRect()
    const flex = n >= 1
    const mainSize = isRow ? c.clientWidth : c.clientHeight
    const used = r.reduce((s, x) => s + (isRow ? x.width : x.height), 0) + (n >= 6 ? p.gap * (items.length - 1) : 0)
    const tops = new Set(r.map((x) => Math.round(isRow ? x.top : x.left)))
    setM({ free: flex ? Math.round(mainSize - used) : 0, lines: flex && n >= 5 && p.wrap === 'wrap' ? tops.size : 1, cross: Math.round(isRow ? cr.height : cr.width), contentCross: Math.round(Math.max(...r.map((x) => (isRow ? x.height : x.width)))) })
  }

  const notes: string[] = []
  if (n === 0) notes.push(L('Without display: flex the divs are normal blocks stacked vertically.', 'display: flex ke bina divs normal blocks hain jo vertical stack hote hain.'))
  if (n >= 4 && p.align !== 'stretch' && !p.tall && isRow && p.wrap === 'nowrap') notes.push(L('align-items seems to do little: the container is only as tall as its tallest item, so there is no free space on the cross axis. Tick "fixed container height".', 'align-items kuch khaas nahi karta: container sirf sabse ooncha item jitna hai, cross axis par free space nahi. "fixed container height" tick karo.'))
  if (n >= 3 && p.just !== 'flex-start' && m && m.free <= 0) notes.push(L(`justify-content has nothing to distribute: free space is ${m.free}px (items fill or overflow the line). Try wrap, a wider container or fewer items.`, `justify-content ke paas baantne ko kuch nahi: free space ${m.free}px hai (items line bhar dete ya overflow karte hain). Wrap, chaudha container ya kam items try karo.`))
  if (n >= 5 && p.wrap === 'nowrap' && m && m.free < 0) notes.push(L('Items overflow the container because wrapping is off and they cannot shrink below their size here. Set flex-wrap: wrap.', 'Wrapping band hai aur items yahan apne size se chhote nahi ho sakte, isliye container se overflow karte hain. flex-wrap: wrap lagao.'))
  if (n >= 2 && !isRow) notes.push(L('flex-direction: column swaps the axes: justify-content now works vertically and align-items horizontally.', 'flex-direction: column axes badal deta hai: ab justify-content vertical aur align-items horizontal kaam karta hai.'))
  if (p.grow && n >= 1) notes.push(L('flex-grow: 1 on item 2 lets it take all the free space on the main axis, so justify-content has nothing left to distribute.', 'Item 2 par flex-grow: 1 use main axis ki saari free space de deta hai, isliye justify-content ke paas baantne ko kuch nahi bachta.'))

  return (
    <Panel title={L('Flexbox: axes, alignment and free space', 'Flexbox: axes, alignment aur free space')} badge={<RealBadge lang={lang} />}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <div className="grid gap-1.5">
            <Select label="flex-direction" value={p.dir} options={DIRS} onChange={(v) => setP({ ...p, dir: v })} />
            <Select label="justify-content" value={p.just} options={JUST} onChange={(v) => setP({ ...p, just: v })} />
            <Select label="align-items" value={p.align} options={ALIGN} onChange={(v) => setP({ ...p, align: v })} />
            <Select label="flex-wrap" value={p.wrap} options={WRAP} onChange={(v) => setP({ ...p, wrap: v })} />
            <Slider label="gap" value={p.gap} min={0} max={32} onChange={(v) => setP({ ...p, gap: v })} />
            <Slider label={L('container', 'container')} value={p.width} min={220} max={480} step={10} onChange={(v) => setP({ ...p, width: v })} />
            <div className="flex flex-wrap gap-3 text-xs"><label className="flex items-center gap-1"><input type="checkbox" checked={p.tall} onChange={(e) => setP({ ...p, tall: e.target.checked })} className="accent-brand" />{L('fixed container height (170px)', 'fixed container height (170px)')}</label><label className="flex items-center gap-1"><input type="checkbox" checked={p.grow} onChange={(e) => setP({ ...p, grow: e.target.checked })} className="accent-brand" />{L('item 2: flex-grow 1', 'item 2: flex-grow 1')}</label></div>
          </div>
          <pre className="overflow-x-auto rounded-xl bg-[#0b1026] p-2 font-mono text-xs text-slate-200">{`.c {\n${decl.map((d, i) => `  ${d};${i < n ? '' : '  /* not applied yet */'}`).join('\n')}\n}`}</pre>
        </div>
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-3 text-xs"><span className="rounded bg-sky-500/20 px-2 py-0.5">{L('Main axis', 'Main axis')} {p.dir === 'row' ? '→' : p.dir === 'row-reverse' ? '←' : p.dir === 'column' ? '↓' : '↑'}</span><span className="rounded bg-emerald-500/20 px-2 py-0.5">{L('Cross axis', 'Cross axis')} {isRow ? '↓' : '→'}</span></div>
          <div className="overflow-x-auto"><LiveFrame html={HTML} css={css} width={p.width} height={p.tall ? 190 : 230} onFrame={measure} label="Flexbox preview" /></div>
          <StepBar s={stepper} n={6} text={n === 0 ? L('press Next to apply one property at a time', 'ek ek property lagane ke liye Next dabao') : decl[n - 1]} />
          {m && <p className="text-xs text-muted">{L('Measured: free space on the main axis', 'Measured: main axis par free space')} <b className="text-fg">{m.free}px</b> · {L('lines', 'lines')} <b className="text-fg">{m.lines}</b> · {L('container cross size', 'container cross size')} <b className="text-fg">{m.cross}px</b> ({L('tallest item', 'sabse ooncha item')} {m.contentCross}px)</p>}
        </div>
      </div>
      <Notes items={notes} title={L('If a property seems to do nothing', 'Agar property kuch nahi karti lagti')} />
    </Panel>
  )
}
