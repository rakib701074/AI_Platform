import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import CodeMirror, { type ReactCodeMirrorProps } from '@uiw/react-codemirror'
import { html } from '@codemirror/lang-html'
import { oneDark } from '@codemirror/theme-one-dark'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { Badge, Btn, Card } from '../../components/common/ui'
import LessonVisual from '../learning/LessonVisual'
import { useApp } from '../../lib/AppState'
import { buildDomModel, parseHtml, type DomNode } from './domModel'
import { explainStep } from './explain'
import { toScene } from './helpers'
import type { HtmlLesson } from './types'

const ext = [html()]
type EditorHandle = Parameters<NonNullable<ReactCodeMirrorProps['onCreateEditor']>>[0]

function Row({ n, current, selected, onPick, reduce }: { n: DomNode; current: boolean; selected: boolean; onPick: () => void; reduce: boolean | null }) {
  const attrs = n.attrs.map((a) => ` ${a.name}="${a.value.length > 24 ? a.value.slice(0, 23) + '…' : a.value}"`).join('')
  const label = n.kind === 'element' ? <><span className="text-sky-400">&lt;{n.name}</span><span className="text-amber-300">{attrs}</span><span className="text-sky-400">&gt;</span></>
    : n.kind === 'text' ? <span className="text-emerald-400">"{n.text}"</span>
    : n.kind === 'comment' ? <span className="text-muted">&lt;!-- {n.text} --&gt;</span>
    : n.kind === 'doctype' ? <span className="text-violet-400">&lt;!doctype {n.name}&gt;</span>
    : <span className="font-bold">#document</span>
  return (
    <motion.li layout={!reduce} initial={reduce ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.18 }} style={{ marginLeft: n.depth * 16 }}>
      <button onClick={onPick} aria-current={current ? 'step' : undefined} aria-pressed={selected}
        className={`flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left font-mono text-xs transition ${current ? 'bg-brand/25 ring-1 ring-brand' : selected ? 'bg-panel2 ring-1 ring-line' : 'hover:bg-panel2'}`}>
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {n.implied && <Badge tone="amber">added by parser</Badge>}
      </button>
    </motion.li>
  )
}

// DOM lab: the editable HTML is parsed by the browser's real parser; the tree is exactly what it built. Step through creation order.
export default function HtmlDomLab({ lesson }: { lesson: HtmlLesson }) {
  const { theme, lang } = useApp()
  const reduce = useReducedMotion()
  const [code, setCode] = useState(lesson.visual.demoHtml)
  const [debounced, setDebounced] = useState(code)
  useEffect(() => { const t = setTimeout(() => setDebounced(code), 300); return () => clearTimeout(t) }, [code])
  const model = useMemo(() => buildDomModel(parseHtml(debounced), debounced), [debounced])
  const total = model.nodes.length

  // Step and selection belong to a model: when the code changes they reset to "show everything" without an effect.
  const [st, setSt] = useState<{ m: typeof model; step: number; sel: number | null; playing: boolean; speed: number }>({ m: model, step: total, sel: null, playing: false, speed: 1 })
  const fresh = st.m === model
  const step = fresh ? st.step : total
  const sel = fresh ? st.sel : null
  const playing = fresh && st.playing
  const speed = st.speed
  const upd = (p: Partial<typeof st>) => setSt({ m: model, step: step, sel, playing, speed, ...p })

  const view = useRef<EditorHandle | null>(null)
  const show = (n: DomNode | undefined) => { if (n?.range) view.current?.dispatch({ selection: { anchor: n.range[0], head: n.range[1] }, scrollIntoView: true }) }
  const goStep = (s: number) => { const c = Math.max(0, Math.min(total, s)); upd({ step: c, sel: null, playing: false }); show(model.nodes[c - 1]) }
  const pick = (n: DomNode) => { upd({ sel: n.id, playing: false }); show(n) }

  const latest = useRef({ step, total, model })
  useEffect(() => { latest.current = { step, total, model } })
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => {
      const { step: s, total: tot, model: m } = latest.current
      if (s >= tot) { setSt((x) => ({ ...x, playing: false })); return }
      setSt((x) => ({ ...x, step: s + 1, sel: null }))
      show(m.nodes[s])
    }, 900 / speed)
    return () => clearInterval(t)
  }, [playing, speed]) // eslint-disable-line react-hooks/exhaustive-deps

  const visible = model.nodes.slice(0, step)
  const current = step > 0 ? model.nodes[step - 1] : undefined
  const focus = sel !== null ? model.nodes[sel] : current
  const parent = focus && focus.parent !== null ? model.nodes[focus.parent] : null

  return (
    <div className="space-y-4">
      {lesson.visual.scene && <LessonVisual scene={toScene(lesson.visual.scene, lang)} />}
      <Card className="space-y-3 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold">{lang === 'hi' ? 'DOM lab: aapka HTML, browser ka asli tree' : 'DOM lab: your HTML, the browser\'s real tree'}</h3>
          <Badge tone="green">{lang === 'hi' ? 'Asli browser parser' : 'Real browser parser'}</Badge>
        </div>
        <p className="text-sm text-muted">{lesson.visual.caption[lang]}</p>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-2">
            <div className="text-xs font-bold uppercase text-muted">{lang === 'hi' ? 'HTML source (edit karo)' : 'HTML source (editable)'}</div>
            <div className="overflow-hidden rounded-xl border border-line">
              <CodeMirror value={code} height="280px" theme={theme === 'dark' ? oneDark : 'light'} extensions={ext} onChange={setCode}
                onCreateEditor={(v) => { view.current = v }} basicSetup={{ lineNumbers: true, foldGutter: false }} aria-label="HTML source" />
            </div>
            <p className="text-xs text-muted">{lang === 'hi' ? 'Yahan edit karne se sirf is visualization badalta hai, aapke lesson progress ko nahi.' : 'Editing here only changes this visualization, not your lesson progress.'}</p>
          </div>
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Btn onClick={() => { if (playing) upd({ playing: false }); else if (step >= total) { upd({ step: 0, sel: null, playing: true }) } else upd({ playing: true }) }}>{playing ? <Pause size={15} /> : <Play size={15} />}{playing ? 'Pause' : 'Play'}</Btn>
              <Btn variant="ghost" onClick={() => goStep(step - 1)} disabled={step === 0} title="Previous step"><ChevronLeft size={15} />Prev</Btn>
              <Btn variant="ghost" onClick={() => goStep(step + 1)} disabled={step >= total} title="Next step">Next<ChevronRight size={15} /></Btn>
              <Btn variant="ghost" onClick={() => goStep(0)}><RotateCcw size={15} />Restart</Btn>
              <label className="flex items-center gap-2 text-xs">Speed
                <input type="range" min={0.5} max={3} step={0.5} value={speed} onChange={(e) => upd({ speed: +e.target.value })} className="w-20 accent-brand" aria-label="Animation speed" />{speed}x</label>
            </div>
            <p className="text-xs text-muted" aria-live="polite">Step {step} / {total}{current ? ` - ${explainStep(current, current.parent !== null ? model.nodes[current.parent] : null, lang)}` : ''}</p>
            <ul className="max-h-64 space-y-0.5 overflow-auto rounded-xl border border-line bg-bg p-2" aria-label="DOM tree">
              <AnimatePresence initial={false}>
                {visible.map((n) => <Row key={n.id} n={n} reduce={reduce} current={current?.id === n.id} selected={sel === n.id} onPick={() => pick(n)} />)}
              </AnimatePresence>
              {visible.length === 0 && <li className="p-2 text-xs text-muted">{lang === 'hi' ? 'Khaali: Play ya Next dabao.' : 'Empty: press Play or Next.'}</li>}
            </ul>
            {focus && (
              <div className="space-y-1 rounded-xl bg-panel2 p-3 text-xs" aria-label="Selected node details">
                <div className="flex flex-wrap items-center gap-2 font-semibold">{focus.kind === 'element' ? `<${focus.name}>` : focus.name}
                  {focus.implied && <Badge tone="amber">{lang === 'hi' ? 'Parser ne jodi' : 'Created by the parser'}</Badge>}
                  {focus.isVoid && <Badge>void</Badge>}
                  {focus.kind === 'element' && !focus.implied && <Badge tone="green">{lang === 'hi' ? 'Aapke source mein' : 'In your source'}</Badge>}</div>
                {parent && <div>{lang === 'hi' ? 'Parent' : 'Parent'}: <code>{parent.kind === 'element' ? `<${parent.name}>` : parent.name}</code> - {lang === 'hi' ? 'children' : 'children'}: {focus.childCount}</div>}
                {focus.attrs.length > 0 && <div>{lang === 'hi' ? 'Attributes' : 'Attributes'}: {focus.attrs.map((a) => <code key={a.name} className="mr-2">{a.name}="{a.value}"</code>)}</div>}
                {focus.text && <div>{lang === 'hi' ? 'Text' : 'Text'}: "{focus.text}"</div>}
                {focus.range && <div className="text-muted">{lang === 'hi' ? 'Source mein start tag highlight hai.' : 'Its start tag is highlighted in the source.'}</div>}
              </div>
            )}
            <p className="text-xs text-muted">{lang === 'hi' ? `${model.explicit} elements aapne likhe, ${model.implied} parser ne jode.` : `${model.explicit} elements written by you, ${model.implied} added by the parser.`}</p>
          </div>
        </div>
      </Card>
    </div>
  )
}
