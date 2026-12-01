import { useEffect, useMemo, useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { html as htmlLang } from '@codemirror/lang-html'
import { css as cssLang } from '@codemirror/lang-css'
import { oneDark } from '@codemirror/theme-one-dark'
import { CheckCircle2, Circle, Eye, RotateCcw } from 'lucide-react'
import { Badge, Btn, Card, CodeBlock, CopyBtn } from '../../components/common/ui'
import { useApp } from '../../lib/AppState'
import type { CheckResult, LessonProgress } from '../html/progress'
import { allPassed } from '../html/progress'
import { evaluateCss } from './cssRun'
import { ComputedTable, LiveFrame, Slider } from './visuals/common'
import { attachInspect } from './visuals/hooks'
import { cssCodeKey, cssStarter, parseCssCode } from './code'
import type { CssLesson, CssSource } from './types'

const WIDTHS = [{ label: '320', w: 320 }, { label: '390', w: 390 }, { label: '768', w: 768 }, { label: '1024', w: 1024 }, { label: 'Full', w: 0 }]
const DEFAULT_INSPECT = ['display', 'color', 'background-color', 'font-size', 'width', 'height']

export default function CssPractical({ lesson, progress, onProgress, initial }: {
  lesson: CssLesson; progress: LessonProgress | undefined; onProgress: (p: Partial<LessonProgress>) => void; initial?: CssSource
}) {
  const { theme, lang } = useApp()
  const start = initial ?? parseCssCode(progress?.code) ?? cssStarter(lesson)
  const [src, setSrc] = useState<CssSource>(start)
  const [debounced, setDebounced] = useState<CssSource>(start)
  const [tab, setTab] = useState<'html' | 'css'>('css')
  const [results, setResults] = useState<CheckResult[] | null>(null)
  const [width, setWidth] = useState(0)
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null)
  const [el, setEl] = useState<Element | null>(null)
  const [showSol, setShowSol] = useState(false)
  const ext = useMemo(() => (tab === 'html' ? [htmlLang()] : [cssLang()]), [tab])

  useEffect(() => { const t = setTimeout(() => setDebounced(src), 450); return () => clearTimeout(t) }, [src])
  // The checks render the learner's code in a hidden frame with the real engine and read computed styles, layout and rules.
  useEffect(() => {
    let live = true
    evaluateCss(lesson.practice.checks, debounced).then((r) => { if (live) setResults(r) })
    return () => { live = false }
  }, [lesson, debounced])
  useEffect(() => { const t = setTimeout(() => onProgress({ code: cssCodeKey(debounced) }), 600); return () => clearTimeout(t) }, [debounced]) // eslint-disable-line react-hooks/exhaustive-deps
  const done = !!results && allPassed(results)
  useEffect(() => { if (done && !progress?.practicePassed) onProgress({ practicePassed: true }) }, [done]) // eslint-disable-line react-hooks/exhaustive-deps

  const passed = results?.filter((r) => r.passed).length ?? 0
  const changed = cssCodeKey(src) !== cssCodeKey(cssStarter(lesson))

  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="green">{lang === 'hi' ? 'BROWSER SANDBOX: asli rendering' : 'BROWSER SANDBOX: real rendering'}</Badge>
          <Badge tone="blue">{lang === 'hi' ? 'TASK CHECKS: browser ke computed styles' : 'TASK CHECKS: browser-computed styles'}</Badge>
          <Badge>{lang === 'hi' ? 'Koi simulation nahi' : 'Nothing here is simulated'}</Badge>
          <Badge tone="amber">{lang === 'hi' ? 'Scripts band hain' : 'Scripts are disabled'}</Badge>
        </div>
        <p className="text-sm"><b>Task:</b> {lesson.practice.task[lang]}</p>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <div role="tablist" aria-label="Editor" className="flex gap-1">{(['css', 'html'] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase ${tab === t ? 'grad-bg text-white' : 'border border-line bg-panel2'}`}>{t}</button>)}</div>
              <Btn variant="ghost" onClick={() => { if (!changed || confirm(lang === 'hi' ? 'Aapka code starter se badal jayega. Aage badhein?' : 'Replace your code with the starter?')) { setSrc(cssStarter(lesson)); setDebounced(cssStarter(lesson)) } }}><RotateCcw size={15} />Reset</Btn>
              <CopyBtn text={tab === 'html' ? src.html : src.css} label="Copy code" />
            </div>
            <div className="overflow-hidden rounded-xl border border-line">
              <CodeMirror value={tab === 'html' ? src.html : src.css} height="340px" theme={theme === 'dark' ? oneDark : 'light'} extensions={ext}
                onChange={(v) => setSrc((s) => (tab === 'html' ? { ...s, html: v } : { ...s, css: v }))} aria-label={tab === 'html' ? 'HTML editor' : 'CSS editor'} basicSetup={{ lineNumbers: true, foldGutter: false }} />
            </div>
            <p className="text-xs text-muted">{lang === 'hi' ? 'HTML editor sirf <body> ka content leta hai. Preview apne aap update hota hai.' : 'The HTML editor holds the <body> content. The preview and checks update as you type.'}</p>
          </div>
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Viewport width">
              <span className="mr-1 text-xs font-bold uppercase text-muted">{lang === 'hi' ? 'Viewport' : 'Viewport'}</span>
              {WIDTHS.map((x) => <button key={x.label} onClick={() => setWidth(x.w)} aria-pressed={width === x.w} className={`rounded-lg px-2.5 py-1 text-xs ${width === x.w ? 'grad-bg text-white' : 'border border-line bg-panel2'}`}>{x.label}</button>)}
            </div>
            <Slider label={lang === 'hi' ? 'Width' : 'Width'} value={width || 800} min={280} max={1280} step={10} onChange={setWidth} />
            <div className="overflow-x-auto rounded-xl border border-line bg-bg p-1"><LiveFrame html={debounced.html} css={debounced.css} width={width || undefined} height={320} label="Live preview"
              onFrame={(f) => { setFrame(f); setEl(null); attachInspect(f, setEl) }} /></div>
            <p className="text-xs text-muted">{lang === 'hi' ? 'Preview mein kisi element par click karo: neeche uski computed values dikhengi. Checks hamesha 800px par chalte hain (kuch checks apne widths khud chunte hain).' : 'Click an element in the preview to read its computed values below. Checks always run at 800px (some checks pick their own widths).'}</p>
          </div>
        </div>
        <ComputedTable frame={frame} el={el} props={lesson.visual.inspect ?? DEFAULT_INSPECT} />
      </Card>

      <Card className="space-y-2 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2" aria-live="polite">
          <h3 className="font-bold">Task checks <span className="text-sm font-normal text-muted">{results ? `${passed}/${results.length}` : '…'}</span></h3>
          {progress?.practicePassed ? <Badge tone="green">{lang === 'hi' ? 'Task poora hua' : 'Task completed'}</Badge> : <Badge tone="gray">{lang === 'hi' ? 'Abhi pending' : 'Not completed yet'}</Badge>}
        </div>
        <ul className="space-y-1.5">
          {lesson.practice.checks.map((c, i) => {
            const ok = results?.[i]?.passed
            return (
              <li key={c.id} className="flex items-start gap-2 text-sm">
                {ok ? <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-500" aria-label="passed" /> : <Circle size={17} className="mt-0.5 shrink-0 text-muted" aria-label="not yet" />}
                <span><span>{c.label[lang]}</span>{!ok && <span className="block text-xs text-muted">Hint: {c.hint[lang]}</span>}</span>
              </li>
            )
          })}
        </ul>
        <p className="text-xs text-muted">{lang === 'hi' ? 'Checks aapke apne code ko browser mein render karke computed styles, layout aur stylesheet padhte hain. Kisi aur valid solution ko bhi pass karna chahiye. Ye design quality nahi parakhte.' : 'Checks render your own code in the browser and read computed styles, layout and your stylesheet, so any valid solution passes, not just the reference one. They cannot judge design quality.'}</p>
        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
          <Btn variant="ghost" onClick={() => { if (!showSol) { if (!confirm(lang === 'hi' ? 'Solution dekhne par is lesson par "solution dekha" ka nishaan lagega. Pehle khud koshish karo. Dekhein?' : 'Viewing the solution marks this lesson as "solution viewed". Try it yourself first. Show it?')) return; onProgress({ solutionViewed: true }) } setShowSol(!showSol) }}><Eye size={15} />{showSol ? (lang === 'hi' ? 'Solution chhupao' : 'Hide solution') : (lang === 'hi' ? 'Solution dikhao' : 'Show solution')}</Btn>
          {progress?.solutionViewed && <Badge tone="amber">{lang === 'hi' ? 'Solution dekha gaya' : 'Solution viewed'}</Badge>}
        </div>
        {showSol && <div className="grid gap-2 lg:grid-cols-2"><CodeBlock code={lesson.practice.solutionHtml} lang="html" /><CodeBlock code={lesson.practice.solutionCss} lang="css" /></div>}
      </Card>
    </div>
  )
}
