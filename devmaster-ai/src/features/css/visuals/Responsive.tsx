import { useRef, useState } from 'react'
import { Badge } from '../../../components/common/ui'
import { flattenRules } from '../cssRun'
import type { CssLesson } from '../types'
import { LiveFrame, Notes, Panel, RealBadge, Slider } from './common'
import { useL } from './hooks'

interface Info { queries: { q: string; on: boolean }[]; tracks: number; overflow: boolean }
const PRESETS = [320, 390, 600, 768, 1024, 1440]

export default function ResponsiveVisual({ lesson }: { lesson: CssLesson }) {
  const { L, lang } = useL()
  const [w, setW] = useState(900)
  const [info, setInfo] = useState<Info | null>(null)
  const frame = useRef<HTMLIFrameElement | null>(null)

  // Every number below comes from the real iframe: matchMedia is evaluated against ITS viewport width.
  const measure = (f: HTMLIFrameElement) => {
    frame.current = f
    const doc = f.contentDocument, win = f.contentWindow
    if (!doc || !win) return
    const media = flattenRules([...doc.styleSheets].flatMap((s) => [...s.cssRules])).filter((r): r is CSSMediaRule => 'media' in r)
    const qs = [...new Set(media.map((r) => r.media.mediaText))].map((q) => ({ q, on: win.matchMedia(q).matches }))
    const cards = doc.querySelector('.cards')
    const t = cards ? win.getComputedStyle(cards).gridTemplateColumns.split(/\s+/).filter((x) => x.endsWith('px')).length : 0
    setInfo({ queries: qs, tracks: t || 1, overflow: doc.documentElement.scrollWidth > win.innerWidth + 1 })
  }
  const change = (v: number) => { setW(v); setTimeout(() => frame.current && measure(frame.current), 40) }

  const notes: string[] = []
  if (info?.overflow) notes.push(L('Horizontal overflow: something is wider than the viewport, so the page scrolls sideways.', 'Horizontal overflow: kuch viewport se chauda hai, isliye page side mein scroll hota hai.'))
  if (info && info.queries.length && info.queries.every((q) => q.q.includes('min-width'))) notes.push(L('Mobile-first: the base styles are for small screens and each min-width query adds layout as space grows.', 'Mobile-first: base styles chhoti screens ke liye hain aur har min-width query jagah badhne par layout jodti hai.'))
  notes.push(L('Without <meta name="viewport" content="width=device-width, initial-scale=1"> phones render a zoomed-out ~980px desktop layout, so none of these queries would ever look narrow. This lab adds the tag automatically.', '<meta name="viewport" content="width=device-width, initial-scale=1"> ke bina phones ~980px ka zoomed-out desktop layout dikhate hain, isliye in queries ko kabhi narrow nahi dikhta. Ye lab tag apne aap jodta hai.'))

  return (
    <Panel title={L('Responsive viewport', 'Responsive viewport')} badge={<RealBadge lang={lang} />}>
      <div className="space-y-2">
        <Slider label={L('viewport', 'viewport')} value={w} min={280} max={1440} step={10} onChange={change} />
        <div className="flex flex-wrap gap-1" role="group" aria-label="Viewport presets">{PRESETS.map((p) => <button key={p} onClick={() => change(p)} aria-pressed={w === p} className={`rounded-lg px-2.5 py-1 text-xs ${w === p ? 'grad-bg text-white' : 'border border-line bg-panel2'}`}>{p}</button>)}</div>
      </div>
      <div className="overflow-x-auto rounded-xl border border-line bg-bg p-2"><LiveFrame html={lesson.visual.demoHtml} css={lesson.visual.demoCss} width={w} height={260} onFrame={measure} label="Responsive preview" /></div>
      {info && (
        <div className="grid gap-3 text-xs md:grid-cols-2">
          <div className="space-y-1 rounded-xl bg-panel2 p-3"><div className="font-bold uppercase text-muted">{L('Media queries in the stylesheet', 'Stylesheet ki media queries')}</div>
            {info.queries.length === 0 ? <p>{L('None.', 'Koi nahi.')}</p> : info.queries.map((q) => <div key={q.q} className="flex items-center justify-between gap-2"><code>@media {q.q}</code><Badge tone={q.on ? 'green' : 'gray'}>{q.on ? L('active', 'active') : L('off', 'off')}</Badge></div>)}</div>
          <div className="space-y-1 rounded-xl bg-panel2 p-3"><div className="font-bold uppercase text-muted">{L('Measured layout', 'Measured layout')}</div>
            <p>{L('Viewport', 'Viewport')}: <b>{w}px</b></p><p>{L('Card columns', 'Card columns')}: <b>{info.tracks}</b></p><p>{L('Horizontal scroll', 'Horizontal scroll')}: <b>{info.overflow ? L('yes', 'haan') : L('no', 'nahi')}</b></p></div>
        </div>
      )}
      <Notes items={notes} title={L('What to notice', 'Kya dekhna hai')} />
    </Panel>
  )
}
