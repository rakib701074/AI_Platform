import { useState } from 'react'
import { Badge } from '../../../components/common/ui'
import { cascadeWinner, cmpSpec, specificity, type CascadeRule, type Spec } from '../cssLogic'
import { LiveFrame, Panel, RealBadge, StepBar } from './common'
import { useL, useStepper } from './hooks'

const SELECTORS = ['p', '.note', '#x', 'p.note', '#x.note', 'p:first-child', '.zzz'] as const
const COLORS = ['red', 'green', 'blue', 'purple'] as const
const RGB: Record<string, string> = { red: 'rgb(255, 0, 0)', green: 'rgb(0, 128, 0)', blue: 'rgb(0, 0, 255)', purple: 'rgb(128, 0, 128)' }
interface Rule { id: string; sel: string; color: string; imp: boolean }
const START: Rule[] = [{ id: 'r1', sel: 'p', color: 'blue', imp: false }, { id: 'r2', sel: '.note', color: 'green', imp: false }, { id: 'r3', sel: '#x', color: 'red', imp: false }]
const fmt = (s: Spec) => `(${s.join(',')})`

export default function CascadeVisual() {
  const { L, lang } = useL()
  const [rules, setRules] = useState<Rule[]>(START)
  const [inline, setInline] = useState<{ on: boolean; color: string; imp: boolean }>({ on: false, color: 'purple', imp: false })
  const [real, setReal] = useState<{ color: string; match: Record<string, boolean> } | null>(null)
  const stepper = useStepper(5)

  const upd = (id: string, p: Partial<Rule>) => setRules((r) => r.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const move = (i: number, d: number) => setRules((r) => { const a = [...r]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a })

  const css = rules.map((r) => `${r.sel} { color: ${r.color}${r.imp ? ' !important' : ''}; }`).join('\n')
  const html = `<p id="x" class="note"${inline.on ? ` style="color: ${inline.color}${inline.imp ? ' !important' : ''}"` : ''}>Which colour wins?</p>`
  const measure = (f: HTMLIFrameElement) => {
    const p = f.contentDocument?.getElementById('x')
    if (!p) return
    setReal({ color: f.contentWindow!.getComputedStyle(p).color, match: Object.fromEntries(rules.map((r) => [r.id, p.matches(r.sel)])) })
  }

  const cr: (CascadeRule & { c: string })[] = rules.map((r, i) => ({ id: r.id, selector: r.sel, value: r.color, important: r.imp, order: i, c: r.color }))
  const matching = cr.filter((r) => real?.match[r.id])
  const res = cascadeWinner(matching, inline.on ? { value: inline.color, important: inline.imp } : undefined)
  const predicted = res.winner === 'inline' ? inline.color : cr.find((r) => r.id === res.winner)?.c
  const agree = !!real && (predicted ? real.color === RGB[predicted] : real.color === 'rgb(0, 0, 0)')

  // Step-by-step narrowing of the candidates, in the order the browser compares them.
  type Item = { id: string; label: string; spec: Spec; imp: boolean; inl: boolean; order: number; color: string }
  const all: Item[] = [...matching.map((r) => ({ id: r.id, label: r.selector, spec: specificity(r.selector), imp: !!r.important, inl: false, order: r.order, color: r.c })), ...(inline.on ? [{ id: 'inline', label: 'style=""', spec: [0, 0, 0] as Spec, imp: inline.imp, inl: true, order: 999, color: inline.color }] : [])]
  const maxBy = (xs: Item[], f: (x: Item) => number) => { const m = Math.max(...xs.map(f)); return xs.filter((x) => f(x) === m) }
  const s1 = all, s2 = all.length ? maxBy(s1, (x) => (x.imp ? 1 : 0)) : [], s3 = s2.length ? maxBy(s2, (x) => (x.inl ? 1 : 0)) : [], s4 = s3.length ? s3.filter((x) => s3.every((y) => cmpSpec(x.spec, y.spec) >= 0)) : [], s5 = s4.length ? [s4.reduce((a, b) => (b.order > a.order ? b : a))] : []
  const stages = [s1, s1, s2, s3, s4, s5]
  const stageText = [L('All rules (grey: does not match the element)', 'Saare rules (grey: element se match nahi karta)'), L('Keep only rules that match the element', 'Sirf wo rules rakho jo element se match karein'), L('Compare importance: !important wins', 'Importance compare karo: !important jeetta hai'), L('Inline style beats selectors', 'Inline style selectors ko harata hai'), L('Compare specificity (ids, classes, types)', 'Specificity compare karo (ids, classes, types)'), L('Equal? The later rule wins', 'Barabar? Baad wala rule jeetta hai')]
  const shown = stepper.step === 0 ? null : stages[stepper.step]
  const row = (i: number) => rules[i]

  return (
    <Panel title={L('Cascade and specificity', 'Cascade aur specificity')} badge={<RealBadge lang={lang} />}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <p className="text-xs text-muted">{L('Target: ', 'Target: ')}<code>&lt;p id="x" class="note"&gt;</code></p>
          {rules.map((r, i) => (
            <div key={r.id} className={`space-y-1 rounded-xl border p-2 text-xs ${real && !real.match[r.id] ? 'border-line opacity-50' : 'border-line'}`}>
              <div className="flex flex-wrap items-center gap-2">
                <select aria-label={`Selector ${i + 1}`} value={r.sel} onChange={(e) => upd(r.id, { sel: e.target.value })} className="rounded-lg border border-line bg-bg px-2 py-1 font-mono">{SELECTORS.map((s) => <option key={s}>{s}</option>)}</select>
                <select aria-label={`Colour ${i + 1}`} value={r.color} onChange={(e) => upd(r.id, { color: e.target.value })} className="rounded-lg border border-line bg-bg px-2 py-1">{COLORS.map((c) => <option key={c}>{c}</option>)}</select>
                <label className="flex items-center gap-1"><input type="checkbox" checked={r.imp} onChange={(e) => upd(r.id, { imp: e.target.checked })} className="accent-brand" />!important</label>
                <span className="ml-auto flex gap-1"><button aria-label="Move earlier" onClick={() => move(i, -1)} className="rounded bg-panel2 px-1.5">↑</button><button aria-label="Move later" onClick={() => move(i, 1)} className="rounded bg-panel2 px-1.5">↓</button></span>
              </div>
              <div className="text-muted">{L('specificity', 'specificity')} <b className="text-fg">{fmt(specificity(r.sel))}</b> · {L('source order', 'source order')} {i + 1}{real && !real.match[r.id] ? ` · ${L('no match', 'match nahi')}` : ''}</div>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line p-2 text-xs">
            <label className="flex items-center gap-1"><input type="checkbox" checked={inline.on} onChange={(e) => setInline({ ...inline, on: e.target.checked })} className="accent-brand" />style="color: …"</label>
            <select aria-label="Inline colour" value={inline.color} onChange={(e) => setInline({ ...inline, color: e.target.value })} className="rounded-lg border border-line bg-bg px-2 py-1">{COLORS.map((c) => <option key={c}>{c}</option>)}</select>
            <label className="flex items-center gap-1"><input type="checkbox" checked={inline.imp} onChange={(e) => setInline({ ...inline, imp: e.target.checked })} className="accent-brand" />!important</label>
          </div>
        </div>
        <div className="min-w-0 space-y-2">
          <LiveFrame html={html} css={css} height={70} onFrame={measure} label="Cascade preview" />
          <div className="flex flex-wrap items-center gap-2 text-sm">{L('Browser says', 'Browser kehta hai')}: <b>{real?.color ?? '…'}</b>
            {real && <Badge tone={agree ? 'green' : 'red'}>{agree ? L('matches the cascade calculation', 'cascade calculation se match') : L('differs from the calculation', 'calculation se alag')}</Badge>}</div>
          <StepBar s={stepper} n={5} text={stageText[stepper.step]} />
          <ul className="space-y-1 text-xs" aria-label="Candidates">
            {(shown ?? all).map((x) => <li key={x.id} className={`flex items-center justify-between rounded-lg px-2 py-1 ${shown && shown.length === 1 && stepper.step === 5 ? 'bg-emerald-500/15' : 'bg-panel2'}`}><span className="font-mono">{x.label}</span><span>{x.color}{x.imp ? ' !important' : ''} {fmt(x.spec)}</span></li>)}
            {all.length === 0 && <li className="text-muted">{L('No rule matches: the browser default (black) applies.', 'Koi rule match nahi: browser default (black) lagta hai.')}</li>}
          </ul>
          <div className="space-y-1 text-xs">
            {res.ranked.slice(1).map((x) => <p key={x.id} className="rounded-lg bg-amber-500/10 p-2"><b>{x.id === 'inline' ? 'style=""' : rules.find((r) => r.id === x.id) && row(rules.findIndex((r) => r.id === x.id)).sel}</b> {x.reason}</p>)}
          </div>
        </div>
      </div>
    </Panel>
  )
}
