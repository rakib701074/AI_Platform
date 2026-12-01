import { useMemo, useState } from 'react'
import { Badge } from '../../../components/common/ui'
import { parseHtml } from '../../html/domModel'
import { specificity } from '../cssLogic'
import type { CssLesson } from '../types'
import { Notes, Panel, RealBadge } from './common'
import { useL } from './hooks'

const PRESETS = ['p', '.link', '#menu .link', 'nav > a', 'a.active', 'a:not(.active)', '[href]', '.list li', 'li:first-child', 'li:last-child', 'li:nth-child(even)', 'li:not(:last-child)', '.faq > li', '.price', '.btn']

interface Row { el: Element; depth: number }
const walk = (el: Element, depth: number, out: Row[]) => { out.push({ el, depth }); [...el.children].forEach((c) => walk(c, depth + 1, out)) }

// Matching is done by the browser's own selector engine (querySelectorAll on a parsed copy of the demo HTML).
export default function SelectorVisual({ lesson }: { lesson: CssLesson }) {
  const { L, lang } = useL()
  const [sel, setSel] = useState(lesson.id === 'pseudo-classes-elements' ? 'li:not(:last-child)' : '.link')
  const { rows, doc } = useMemo(() => { const d = parseHtml(lesson.visual.demoHtml); const r: Row[] = []; [...d.body.children].forEach((c) => walk(c, 0, r)); return { rows: r, doc: d } }, [lesson])
  let matched: Set<Element> | null = null
  let error = ''
  try { matched = sel.trim() ? new Set(doc.querySelectorAll(sel)) : new Set() } catch { error = L('Not a valid selector.', 'Ye valid selector nahi hai.') }
  const spec = error ? null : specificity(sel)
  const notes: string[] = []
  if (matched && matched.size === 0 && sel.trim()) notes.push(L('This selector matches nothing in this page. A rule with it would silently do nothing: check spelling, the combinator and the element structure.', 'Ye selector is page mein kisi se match nahi karta. Iska rule chupchap kuch nahi karega: spelling, combinator aur element structure dekho.'))
  if (/:(hover|focus|active|visited)/.test(sel)) notes.push(L('State selectors only match while that state is active (a hovered or focused element); this static page has none, so nothing is highlighted.', 'State selectors tabhi match karte hain jab wo state active ho (hover ya focus wala element); is static page mein koi nahi, isliye kuch highlight nahi hota.'))
  const label = (e: Element) => `<${e.tagName.toLowerCase()}${e.id ? ` id="${e.id}"` : ''}${e.className ? ` class="${e.className}"` : ''}>`

  return (
    <Panel title={L('Selector matcher', 'Selector matcher')} badge={<RealBadge lang={lang} />}>
      <label className="block text-xs"><span className="mb-1 block font-bold uppercase text-muted">{L('Type a selector', 'Selector likho')}</span>
        <input value={sel} onChange={(e) => setSel(e.target.value)} spellCheck={false} aria-label="CSS selector" className="w-full rounded-xl border border-line bg-bg px-3 py-2 font-mono text-sm outline-none focus:border-brand" /></label>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Example selectors">{PRESETS.map((p) => <button key={p} onClick={() => setSel(p)} aria-pressed={sel === p} className={`rounded-lg px-2 py-1 font-mono text-[11px] ${sel === p ? 'grad-bg text-white' : 'border border-line bg-panel2'}`}>{p}</button>)}</div>
      <div className="flex flex-wrap items-center gap-2 text-xs" aria-live="polite">
        {error ? <Badge tone="red">{error}</Badge> : <><Badge tone={matched && matched.size ? 'green' : 'gray'}>{matched?.size ?? 0} {L('matches', 'matches')}</Badge>
          <span>{L('specificity', 'specificity')} <b>({spec!.join(', ')})</b> <span className="text-muted">= {L('ids, classes/attributes/pseudo-classes, types', 'ids, classes/attributes/pseudo-classes, types')}</span></span></>}
      </div>
      <ul className="space-y-0.5 rounded-xl border border-line bg-bg p-2 font-mono text-xs" aria-label="Elements">
        {rows.map(({ el, depth }, i) => <li key={i} style={{ marginLeft: depth * 16 }} className={`rounded px-2 py-0.5 ${matched?.has(el) ? 'bg-brand/30 font-bold ring-1 ring-brand' : 'text-muted'}`}>{label(el)}{el.children.length === 0 && el.textContent ? <span className="text-fg/60"> {el.textContent.trim().slice(0, 24)}</span> : null}</li>)}
      </ul>
      <Notes items={notes} title={L('Why nothing matched / what to know', 'Kuch match kyon nahi hua / kya jaanna hai')} />
    </Panel>
  )
}
