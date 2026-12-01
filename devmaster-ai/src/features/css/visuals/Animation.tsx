import { useRef, useState } from 'react'
import { Btn } from '../../../components/common/ui'
import { cubicBezier, EASINGS, steps } from '../cssLogic'
import { LiveFrame, Notes, Panel, RealBadge, Select, Slider } from './common'
import { useL } from './hooks'

const EASE = ['linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out', 'steps(4, end)'] as const
type Mode = 'transition' | 'keyframes'
const DIST = 260
const curve = (e: string, x: number) => (e.startsWith('steps') ? steps(4, x) : cubicBezier(EASINGS[e], x))

type AnimLike = { pause: () => void; currentTime: number | null }

export default function AnimationVisual() {
  const { L, lang } = useL()
  const [p, setP] = useState({ mode: 'transition' as Mode, easing: 'ease' as (typeof EASE)[number], dur: 1000, delay: 0 })
  const [t, setT] = useState(0)
  const [got, setGot] = useState<number | null>(null)
  const frame = useRef<HTMLIFrameElement | null>(null)

  const html = '<div class="track"><div class="ball"></div></div>'
  const base = 'body{margin:0}.track{height:60px;background:#f1f5f9;position:relative}.ball{position:absolute;left:8px;top:14px;width:32px;height:32px;border-radius:50%;background:#2563eb}'
  const css = p.mode === 'keyframes'
    ? `${base}@keyframes slide{from{transform:translateX(0)}to{transform:translateX(${DIST}px)}}.ball{animation:slide ${p.dur}ms ${p.easing} ${p.delay}ms 1 both paused}`
    : base

  const ball = () => frame.current?.contentDocument?.querySelector('.ball') as (HTMLElement & { getAnimations: () => AnimLike[] }) | null
  const readX = () => { const b = ball(); const win = frame.current?.contentWindow; if (!b || !win) return null; const tf = win.getComputedStyle(b).transform; return tf === 'none' ? 0 : new DOMMatrix(tf).m41 }
  // Drive the browser's own animation to a chosen moment, then read where the ball really is.
  const scrub = (ms: number) => {
    setT(ms)
    const a = ball()?.getAnimations()[0]
    if (!a) { setGot(null); return }
    a.pause(); a.currentTime = ms
    setGot(readX())
  }
  const onFrame = (f: HTMLIFrameElement) => { frame.current = f; setT(0); setGot(p.mode === 'keyframes' ? (() => { scrub(0); return readX() })() : null) }
  const play = () => {
    const b = ball(); if (!b) return
    b.style.transition = 'none'; b.style.transform = 'none'; void b.offsetWidth
    b.style.transition = `transform ${p.dur}ms ${p.easing} ${p.delay}ms`; b.style.transform = `translateX(${DIST}px)`
    void b.offsetWidth
    scrub(0)
  }

  const total = p.dur + p.delay
  const prog = Math.min(1, Math.max(0, (t - p.delay) / p.dur))
  const predicted = DIST * curve(p.easing, prog)
  const pts = Array.from({ length: 41 }, (_, i) => { const x = i / 40; return `${(x * 200).toFixed(1)},${(120 - curve(p.easing, x) * 110 - 5).toFixed(1)}` }).join(' ')

  const notes: string[] = []
  if (p.dur < 100) notes.push(L('Under about 100ms an animation is too quick to see; UI transitions usually feel right at 150 to 300ms.', 'Lagbhag 100ms se kam animation dikhne ke liye bahut tez hai; UI transitions aam taur par 150 se 300ms mein sahi lagte hain.'))
  if (p.easing.startsWith('steps')) notes.push(L('steps() jumps between values with no in-between smoothness: useful for sprites and typewriter effects, not for general motion.', 'steps() values ke beech jump karta hai, smoothness nahi: sprites aur typewriter effects ke liye, aam motion ke liye nahi.'))
  if (p.mode === 'transition') notes.push(L('A transition only runs when a property\'s computed value changes after the first style calculation: nothing transitions on page load, and display: none to block or auto sizes cannot be interpolated.', 'Transition tabhi chalta hai jab pehli style calculation ke baad property ki computed value badle: page load par kuch transition nahi hota, aur display: none se block ya auto sizes interpolate nahi hote.'))
  else notes.push(L('A keyframe animation starts by itself when the element is rendered. Here it is paused so you can scrub it; animation-fill-mode: both keeps the first and last frames applied.', 'Keyframe animation element render hote hi apne aap shuru hoti hai. Yahan wo paused hai taaki aap scrub kar sakein; animation-fill-mode: both pehle aur aakhri frames ko lagaye rakhta hai.'))
  if (p.delay > 0) notes.push(L(`The first ${p.delay}ms are the delay: nothing moves yet.`, `Pehle ${p.delay}ms delay hain: abhi kuch nahi hilta.`))

  return (
    <Panel title={L('Transitions and keyframes: scrub the timeline', 'Transitions aur keyframes: timeline scrub karo')} badge={<RealBadge lang={lang} />}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Select label={L('type', 'type')} value={p.mode} options={['transition', 'keyframes'] as const} onChange={(v) => setP({ ...p, mode: v })} />
          <Select label="timing-function" value={p.easing} options={EASE} onChange={(v) => setP({ ...p, easing: v })} />
          <Slider label="duration" value={p.dur} min={50} max={2000} step={50} unit="ms" onChange={(v) => setP({ ...p, dur: v })} />
          <Slider label="delay" value={p.delay} min={0} max={500} step={50} unit="ms" onChange={(v) => setP({ ...p, delay: v })} />
          <div className="overflow-x-auto"><LiveFrame html={html} css={css} height={64} width={320} onFrame={onFrame} label="Animation preview" /></div>
          <div className="flex flex-wrap items-center gap-2">{p.mode === 'transition' && <Btn onClick={play}>{L('Start the transition', 'Transition shuru karo')}</Btn>}
            <span className="text-xs text-muted">{L('Then drag the timeline', 'Phir timeline drag karo')}</span></div>
          <Slider label={L('time', 'time')} value={t} min={0} max={total} step={10} unit="ms" onChange={scrub} />
        </div>
        <div className="min-w-0 space-y-2">
          <svg viewBox="0 0 210 130" className="w-full max-w-sm rounded-xl bg-bg" role="img" aria-label="Easing curve">
            <rect x="5" y="5" width="200" height="120" fill="none" stroke="currentColor" opacity=".2" /><polyline points={pts.split(' ').map((q) => { const [x, y] = q.split(',').map(Number); return `${x + 5},${y}` }).join(' ')} fill="none" stroke="#7c5cff" strokeWidth="2" />
            <circle cx={5 + prog * 200} cy={120 - curve(p.easing, prog) * 110 - 5} r="5" fill="#f43f5e" />
          </svg>
          <p className="text-xs text-muted">{L('x: time progress, y: value progress', 'x: time progress, y: value progress')}</p>
          <div className="rounded-xl bg-panel2 p-3 text-xs"><p>{L('Calculated position', 'Calculated position')}: <b>{predicted.toFixed(1)}px</b></p><p>{L('Position measured in the browser', 'Browser mein measured position')}: <b>{got === null ? L('start the transition first', 'pehle transition shuru karo') : `${got.toFixed(1)}px`}</b></p></div>
        </div>
      </div>
      <Notes items={notes} title={L('What this means / why a transition may not run', 'Iska matlab / transition kyon nahi chalta')} />
    </Panel>
  )
}
