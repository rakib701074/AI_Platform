import { useState } from 'react'
import { boxModel, type BoxInput } from '../cssLogic'
import { LiveFrame, Notes, Panel, RealBadge, Select, Slider, StepBar } from './common'
import { useL, useStepper } from './hooks'

const LAYERS = [
  { k: 'content', hi: 'Content', color: '#60a5fa', z: 60 },
  { k: 'padding', hi: 'Padding', color: '#4ade80', z: 40 },
  { k: 'border', hi: 'Border', color: '#fbbf24', z: 20 },
  { k: 'margin', hi: 'Margin', color: '#fb7185', z: 0 },
] as const

interface Measured { cw: number; ch: number; pw: number; ph: number; bw: number; bh: number }

export default function BoxModelVisual() {
  const { L, lang } = useL()
  const [b, setB] = useState<BoxInput>({ width: 200, height: 100, padding: 20, border: 6, margin: 24, sizing: 'content-box' })
  const [tilt, setTilt] = useState({ x: 55, z: -35 })
  const [m, setM] = useState<Measured | null>(null)
  const stepper = useStepper(4)
  const set = (p: Partial<BoxInput>) => setB((x) => ({ ...x, ...p }))
  const calc = boxModel(b)

  const html = '<div class="box">Content</div>'
  const css = `body{margin:0}.box{box-sizing:${b.sizing};width:${b.width}px;height:${b.height}px;padding:${b.padding}px;border:${b.border}px solid #1e3a8a;margin:${b.margin}px;background:#bfdbfe;font:12px sans-serif}`
  const measure = (f: HTMLIFrameElement) => {
    const e = f.contentDocument?.querySelector('.box') as HTMLElement | null
    if (!e) return
    const r = e.getBoundingClientRect()
    setM({ bw: r.width, bh: r.height, pw: e.clientWidth, ph: e.clientHeight, cw: e.clientWidth - 2 * b.padding, ch: e.clientHeight - 2 * b.padding })
  }

  const sizes = [[calc.contentW, calc.contentH], [calc.paddingW, calc.paddingH], [calc.borderW, calc.borderH], [calc.marginW, calc.marginH]]
  const scale = Math.min(1, 230 / calc.marginW, 130 / calc.marginH)
  const notes: string[] = []
  if (b.sizing === 'content-box' && (b.padding || b.border)) notes.push(L(`width: ${b.width}px sets only the content. With padding and border the box is ${calc.borderW}px wide on screen. border-box would keep it at ${b.width}px.`, `width: ${b.width}px sirf content set karti hai. Padding aur border ke saath box screen par ${calc.borderW}px chauda hai. border-box use ${b.width}px hi rakhta.`))
  if (b.sizing === 'border-box') notes.push(L(`border-box: width includes padding and border, so the content shrinks to ${calc.contentW}px.`, `border-box: width mein padding aur border shamil hain, isliye content ${calc.contentW}px reh jata hai.`))
  if (b.sizing === 'border-box' && b.width < (b.padding + b.border) * 2) notes.push(L('Padding and border are larger than the width: the content collapses to 0 and the box is bigger than width.', 'Padding aur border width se bade hain: content 0 ho jata hai aur box width se bada ho jata hai.'))
  if (b.margin > 0) notes.push(L('Vertical margins between siblings collapse to the larger one; the margin layer never has a background.', 'Siblings ke beech vertical margins bade wale mein collapse hote hain; margin layer ka background nahi hota.'))

  return (
    <Panel title={L('Box model: exploded layers', 'Box model: exploded layers')} badge={<RealBadge lang={lang} />}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <div className="grid gap-1.5">
            <Slider label="width" value={b.width} min={60} max={260} onChange={(v) => set({ width: v })} />
            <Slider label="height" value={b.height} min={40} max={160} onChange={(v) => set({ height: v })} />
            <Slider label="padding" value={b.padding} min={0} max={40} onChange={(v) => set({ padding: v })} />
            <Slider label="border" value={b.border} min={0} max={20} onChange={(v) => set({ border: v })} />
            <Slider label="margin" value={b.margin} min={0} max={50} onChange={(v) => set({ margin: v })} />
            <Select label="box-sizing" value={b.sizing} options={['content-box', 'border-box'] as const} onChange={(v) => set({ sizing: v })} />
          </div>
          <div className="overflow-x-auto"><LiveFrame html={html} css={css} height={Math.min(300, Math.round(calc.marginH + 10))} onFrame={measure} label="Box model preview" /></div>
        </div>
        <div className="min-w-0 space-y-2">
          <div className="relative grid h-64 place-items-center overflow-hidden rounded-xl bg-bg" style={{ perspective: 900 }} role="img" aria-label="Exploded 3D view of the box model layers">
            <div style={{ transformStyle: 'preserve-3d', transform: `rotateX(${tilt.x}deg) rotateZ(${tilt.z}deg)`, position: 'relative', width: 1, height: 1 }}>
              {LAYERS.map((l, i) => {
                const [w, h] = sizes[3 - i]
                const on = stepper.step >= i + 1
                return <div key={l.k} style={{ position: 'absolute', left: -(w * scale) / 2, top: -(h * scale) / 2, width: w * scale, height: h * scale, transform: `translateZ(${l.z}px)`, background: `${l.color}${i === 3 ? '22' : '66'}`, border: `2px ${i === 3 ? 'dashed' : 'solid'} ${l.color}`, opacity: on ? 1 : 0, transition: 'opacity .3s' }}>
                  <span className="absolute left-1 top-0.5 text-[10px] font-bold" style={{ color: l.color }}>{lang === 'hi' ? l.hi : l.k}</span></div>
              })}
            </div>
          </div>
          <StepBar s={stepper} n={4} text={stepper.step === 0 ? L('press Next to add the layers', 'layers jodne ke liye Next dabao') : L(`showing up to ${LAYERS[stepper.step - 1].k}`, `${LAYERS[stepper.step - 1].hi} tak dikh raha hai`)} />
          <div className="grid gap-1.5"><Slider label={L('tilt', 'tilt')} value={tilt.x} min={0} max={80} unit="°" onChange={(v) => setTilt((t) => ({ ...t, x: v }))} /><Slider label={L('spin', 'spin')} value={tilt.z} min={-90} max={90} unit="°" onChange={(v) => setTilt((t) => ({ ...t, z: v }))} /></div>
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl bg-panel2 p-2 text-xs"><table className="w-full"><thead><tr className="text-left text-muted"><th>{L('Layer', 'Layer')}</th><th>{L('Calculated', 'Calculated')}</th><th>{L('Measured in the browser', 'Browser mein measured')}</th></tr></thead><tbody>
        <tr><td>Content</td><td>{calc.contentW} x {calc.contentH}</td><td>{m ? `${Math.round(m.cw)} x ${Math.round(m.ch)}` : '…'}</td></tr>
        <tr><td>Padding box</td><td>{calc.paddingW} x {calc.paddingH}</td><td>{m ? `${Math.round(m.pw)} x ${Math.round(m.ph)}` : '…'}</td></tr>
        <tr><td>Border box</td><td>{calc.borderW} x {calc.borderH}</td><td>{m ? `${Math.round(m.bw)} x ${Math.round(m.bh)}` : '…'}</td></tr>
        <tr><td>Margin box</td><td>{calc.marginW} x {calc.marginH}</td><td>{m ? `${Math.round(m.bw + 2 * b.margin)} x ${Math.round(m.bh + 2 * b.margin)}` : '…'}</td></tr>
      </tbody></table></div>
      <Notes items={notes} title={L('What this means / why it surprises people', 'Iska matlab / log kyon chaunkte hain')} />
    </Panel>
  )
}
