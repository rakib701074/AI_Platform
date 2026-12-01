import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'

export const MIN_PCT = 30
export const MAX_PCT = 70
export const clampPct = (n: number) => Math.max(MIN_PCT, Math.min(MAX_PCT, Math.round(n)))

/**
 * Side-by-side on large screens with a draggable (and keyboard-adjustable) divider whose position is remembered.
 * On small screens the panels stack, preview first, and the divider is hidden.
 */
export default function SplitPane({ left, right, storageKey = 'splitPct', defaultPct = 52 }: { left: ReactNode; right: ReactNode; storageKey?: string; defaultPct?: number }) {
  const [pct, setPct] = useLocalStorage<number>(storageKey, defaultPct)
  const [drag, setDrag] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const p = clampPct(pct)

  const move = (e: PointerEvent) => {
    if (!drag || !box.current) return
    const r = box.current.getBoundingClientRect()
    setPct(clampPct(((e.clientX - r.left) / r.width) * 100))
  }
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); setPct(clampPct(p - 3)) }
    if (e.key === 'ArrowRight') { e.preventDefault(); setPct(clampPct(p + 3)) }
    if (e.key === 'Home') setPct(MIN_PCT)
    if (e.key === 'End') setPct(MAX_PCT)
  }

  return (
    <div ref={box} onPointerMove={move} onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)}
      className="flex flex-col gap-4 lg:grid lg:items-start lg:gap-0 lg:[grid-template-columns:var(--cols)]" style={{ '--cols': `${p}% 14px minmax(0,1fr)` } as CSSProperties}>
      <div className="order-2 min-w-0 lg:order-none lg:pr-1">{left}</div>
      <div role="separator" aria-orientation="vertical" aria-label="Resize panels" aria-valuemin={MIN_PCT} aria-valuemax={MAX_PCT} aria-valuenow={p} tabIndex={0}
        onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); setDrag(true) }} onKeyDown={key} onDoubleClick={() => setPct(defaultPct)}
        title="Drag to resize (double-click to reset)" className={`group hidden cursor-col-resize select-none items-stretch justify-center self-stretch lg:flex ${drag ? 'bg-brand/10' : ''}`}>
        <span className={`my-2 w-1 rounded-full transition ${drag ? 'bg-brand' : 'bg-line group-hover:bg-brand/60 group-focus-visible:bg-brand'}`} />
      </div>
      <div className="order-1 min-w-0 lg:order-none lg:pl-1">{right}</div>
    </div>
  )
}
