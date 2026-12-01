import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Loader2, X, type LucideIcon } from 'lucide-react'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-panel p-5 ${className}`}>{children}</div>
}

export function PageHeader({ title, subtitle, icon: Icon, actions }: {
  title: string; subtitle?: string; icon?: LucideIcon; actions?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        {Icon && <span className="grad-bg grid h-11 w-11 place-items-center rounded-xl text-white"><Icon size={22} /></span>}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
      </div>
      {actions}
    </div>
  )
}

const tones = {
  purple: 'bg-brand/15 text-brand', blue: 'bg-brand2/15 text-brand2',
  green: 'bg-emerald-500/15 text-emerald-500', amber: 'bg-amber-500/15 text-amber-500',
  red: 'bg-rose-500/15 text-rose-500', gray: 'bg-panel2 text-muted',
}
export function Badge({ children, tone = 'gray' }: { children: ReactNode; tone?: keyof typeof tones }) {
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${tones[tone]}`}>{children}</span>
}
export const DemoBadge = () => <Badge tone="amber">DEMO</Badge>

export function Btn({ children, onClick, variant = 'primary', disabled, className = '', title, type = 'button' }: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'ghost' | 'danger'; disabled?: boolean
  className?: string; title?: string; type?: 'button' | 'submit'
}) {
  const v = variant === 'primary' ? 'grad-bg text-white hover:opacity-90'
    : variant === 'danger' ? 'bg-rose-500/15 text-rose-500 hover:bg-rose-500/25'
    : 'border border-line bg-panel2 text-fg hover:border-brand'
  return (
    <button type={type} title={title} disabled={disabled} onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${v} ${className}`}>
      {children}
    </button>
  )
}

export function ProgressBar({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-panel2 ${className}`}>
      <div className="grad-bg h-full rounded-full transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return <div className="flex items-center justify-center gap-2 py-16 text-muted"><Loader2 className="animate-spin" size={18} />{label}</div>
}

export function Empty({ icon: Icon, title, hint }: { icon: LucideIcon; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-dashed border-line py-8 text-center text-muted">
      <Icon size={26} /><p className="font-medium text-fg">{title}</p>{hint && <p className="text-xs">{hint}</p>}
    </div>
  )
}

export function CopyBtn({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [ok, setOk] = useState(false)
  return (
    <Btn variant="ghost" onClick={async () => {
      try { await navigator.clipboard.writeText(text) } catch { /* clipboard blocked */ }
      setOk(true); setTimeout(() => setOk(false), 1400)
    }}>{ok ? <Check size={14} /> : <Copy size={14} />}{ok ? 'Copied' : label}</Btn>
  )
}

export function CodeBlock({ code, lang }: { code: string; lang?: string }) {
  return (
    <div className="overflow-hidden rounded-xl bg-[#0b1026]">
      <div className="flex items-center justify-between px-3 pt-2">
        <span className="text-[10px] uppercase text-slate-500">{lang ?? 'code'}</span><CopyBtn text={code} />
      </div>
      <pre className="overflow-x-auto p-4 pt-2 font-mono text-xs leading-relaxed text-slate-200">{code}</pre>
    </div>
  )
}

export function Modal({ open, onClose, title, children, wide }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" initial={{ opacity: 0 }}
          animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-line bg-panel p-6 ${wide ? 'max-w-3xl' : 'max-w-xl'}`}>
            <div className="mb-4 flex items-start justify-between gap-3">
              <h2 className="text-lg font-bold">{title}</h2>
              <button aria-label="Close" onClick={onClose} className="rounded-lg p-1 text-muted hover:bg-panel2"><X size={18} /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: readonly T[]; value: T; onChange: (t: T) => void }) {
  return (
    <div className="mb-4 flex flex-wrap gap-1 rounded-xl bg-panel2 p-1">
      {tabs.map((t) => (
        <button key={t} onClick={() => onChange(t)}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${value === t ? 'grad-bg text-white' : 'text-muted hover:text-fg'}`}>{t}</button>
      ))}
    </div>
  )
}

export function Accordion({ title, right, children, defaultOpen = false }: {
  title: ReactNode; right?: ReactNode; children: ReactNode; defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="rounded-xl border border-line bg-panel">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
        <span className="font-semibold">{title}</span>
        <span className="flex items-center gap-2 text-muted">{right}<span className={`transition ${open ? 'rotate-90' : ''}`}>›</span></span>
      </button>
      {open && <div className="border-t border-line p-4">{children}</div>}
    </div>
  )
}
