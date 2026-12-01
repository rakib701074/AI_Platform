import { useState } from 'react'
import { LiveFrame, Notes, Panel, RealBadge } from './common'
import { useL } from './hooks'

const POS = ['static', 'relative'] as const
const Z = ['auto', '0', '1', '2', '99'] as const
type Box = { pos: (typeof POS)[number]; z: (typeof Z)[number] }
const NAMES = { a: 'A', b2: 'B', c: 'C', o: 'O (overlay, z-index 1)' } as const
const COLORS: Record<string, string> = { a: '#93c5fd', b2: '#fca5a5', c: '#86efac', o: '#facc15' }

export default function PositioningVisual() {
  const { L, lang } = useL()
  const [boxes, setBoxes] = useState<Record<'a' | 'b2' | 'c', Box>>({ a: { pos: 'static', z: 'auto' }, b2: { pos: 'static', z: 'auto' }, c: { pos: 'static', z: 'auto' } })
  const [ctx, setCtx] = useState(false)
  const [order, setOrder] = useState<string[]>([])

  const html = '<div class="stage"><div class="b a">A</div><div class="b b2">B</div><div class="b c">C</div></div><div class="o">O</div>'
  const css = 'body{margin:0;font:bold 14px sans-serif}.stage{height:110px;padding:14px;background:#f1f5f9;' + (ctx ? 'position:relative;z-index:0;' : '') + '}' +
    '.b{display:inline-block;vertical-align:top;width:90px;height:70px;line-height:70px;text-align:center;color:#0f172a;border:2px solid #fff;box-sizing:border-box}' +
    '.b2,.c{margin-left:-60px}' + (Object.entries(boxes).map(([k, b]) => `.${k}{background:${COLORS[k]};position:${b.pos};${b.z !== 'auto' ? `z-index:${b.z};` : ''}}`).join('')) +
    `.o{position:absolute;left:70px;top:30px;width:40px;height:40px;line-height:40px;text-align:center;background:${COLORS.o}cc;z-index:1}`
  // The real paint order at the point where all four overlap, straight from the browser's hit-testing.
  const measure = (f: HTMLIFrameElement) => {
    const doc = f.contentDocument
    if (!doc) return
    const hits = doc.elementsFromPoint(89, 49).map((e) => ['a', 'b2', 'c', 'o'].find((k) => e.classList.contains(k))).filter((x): x is string => !!x)
    setOrder(hits)
  }

  const set = (k: 'a' | 'b2' | 'c', p: Partial<Box>) => setBoxes((b) => ({ ...b, [k]: { ...b[k], ...p } }))
  const notes: string[] = []
  for (const [k, b] of Object.entries(boxes)) if (b.pos === 'static' && b.z !== 'auto') notes.push(L(`${NAMES[k as 'a']}: z-index ${b.z} is ignored because the element is position: static.`, `${NAMES[k as 'a']}: z-index ${b.z} ignore hota hai kyunki element position: static hai.`))
  if (ctx && Object.values(boxes).some((b) => b.pos === 'relative' && b.z === '99')) notes.push(L('A box with z-index 99 is still below the overlay: the stage is a stacking context (z-index 0), so its children can never rise above the overlay (z-index 1), whatever number they use.', 'z-index 99 wala box phir bhi overlay ke neeche hai: stage ek stacking context (z-index 0) hai, isliye uske children kitna bhi number use karein overlay (z-index 1) ke upar nahi ja sakte.'))
  if (!ctx && Object.values(boxes).some((b) => b.pos === 'relative' && b.z === '99')) notes.push(L('Without a stacking context on the stage, z-index 99 competes directly with the overlay and wins.', 'Stage par stacking context ke bina z-index 99 seedha overlay se compete karke jeet jata hai.'))
  if (Object.values(boxes).every((b) => b.pos === 'static')) notes.push(L('All static: the browser paints in source order, so C is on top of B, and B on top of A. The overlay is positioned, so it paints above all of them.', 'Sab static: browser source order mein paint karta hai, isliye C, B ke upar aur B, A ke upar hai. Overlay positioned hai, isliye sabke upar paint hota hai.'))

  const bottomUp = [...order].reverse()
  return (
    <Panel title={L('Positioning and stacking order', 'Positioning aur stacking order')} badge={<RealBadge lang={lang} />}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          {(['a', 'b2', 'c'] as const).map((k) => (
            <div key={k} className="flex flex-wrap items-center gap-2 text-xs"><b className="w-6" style={{ color: COLORS[k] }}>{NAMES[k]}</b>
              <select aria-label={`${NAMES[k]} position`} value={boxes[k].pos} onChange={(e) => set(k, { pos: e.target.value as Box['pos'] })} className="rounded-lg border border-line bg-bg px-2 py-1">{POS.map((x) => <option key={x}>{x}</option>)}</select>
              <label className="flex items-center gap-1">z-index <select aria-label={`${NAMES[k]} z-index`} value={boxes[k].z} onChange={(e) => set(k, { z: e.target.value as Box['z'] })} className="rounded-lg border border-line bg-bg px-2 py-1">{Z.map((x) => <option key={x}>{x}</option>)}</select></label></div>
          ))}
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={ctx} onChange={(e) => setCtx(e.target.checked)} className="accent-brand" />{L('Make the stage a stacking context (position: relative; z-index: 0)', 'Stage ko stacking context banao (position: relative; z-index: 0)')}</label>
          <div className="overflow-x-auto"><LiveFrame html={html} css={css} height={130} width={300} onFrame={measure} label="Stacking preview" /></div>
          <p className="text-xs text-muted">{L('Top to bottom at the point where all four overlap (from the browser\'s hit-testing)', 'Jahan chaaron overlap karte hain wahan upar se neeche (browser ke hit-testing se)')}: <b className="text-fg">{order.map((k) => NAMES[k as 'a'].split(' ')[0]).join(' › ') || '…'}</b></p>
        </div>
        <div className="min-w-0">
          <div className="grid h-64 place-items-center overflow-hidden rounded-xl bg-bg" style={{ perspective: 800 }} role="img" aria-label="Exploded view of the paint order">
            <div style={{ transformStyle: 'preserve-3d', transform: 'rotateX(60deg) rotateZ(-30deg)', position: 'relative', width: 1, height: 1 }}>
              {bottomUp.map((k, i) => <div key={k} style={{ position: 'absolute', left: -50, top: -35, width: 100, height: 70, transform: `translateZ(${i * 26}px)`, background: `${COLORS[k]}cc`, border: '2px solid #fff', display: 'grid', placeItems: 'center', fontWeight: 700, color: '#0f172a', fontSize: 14 }}>{NAMES[k as 'a'].split(' ')[0]}</div>)}
            </div>
          </div>
          <p className="mt-1 text-xs text-muted">{L('Higher layers are painted later, so they are on top.', 'Upar ki layers baad mein paint hoti hain, isliye upar dikhti hain.')}</p>
        </div>
      </div>
      <Notes items={notes} title={L('Why it is stacked this way', 'Aise stack kyon hai')} />
    </Panel>
  )
}
