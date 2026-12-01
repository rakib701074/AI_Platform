import { useEffect, useState } from 'react'
import { useApp } from '../../../lib/AppState'

export const useL = () => { const { lang } = useApp(); return { lang, L: (en: string, hi: string) => (lang === 'hi' ? hi : en) as string } }
export type LFn = (en: string, hi: string) => string

export function useStepper(n: number, baseMs = 1100) {
  const [st, setSt] = useState({ step: n, playing: false, speed: 1 })
  const { step, playing, speed } = st
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setSt((s) => (s.step >= n ? { ...s, playing: false } : { ...s, step: s.step + 1 })), baseMs / speed)
    return () => clearInterval(t)
  }, [playing, speed, n, baseMs])
  return {
    step, playing, speed,
    go: (s: number) => setSt((x) => ({ ...x, step: Math.max(0, Math.min(n, s)), playing: false })),
    restart: () => setSt((x) => ({ ...x, step: 0, playing: false })),
    toggle: () => setSt((x) => (x.playing ? { ...x, playing: false } : { ...x, step: x.step >= n ? 0 : x.step, playing: true })),
    setSpeed: (v: number) => setSt((x) => ({ ...x, speed: v })),
  }
}

// Click-to-inspect for a frame: call once per load.
export function attachInspect(frame: HTMLIFrameElement, onPick: (el: Element) => void) {
  const doc = frame.contentDocument
  if (!doc?.body) return
  doc.body.style.cursor = 'crosshair'
  doc.body.addEventListener('click', (e) => { e.preventDefault(); const t = e.target as Element; onPick(t === doc.documentElement ? doc.body : t) })
}