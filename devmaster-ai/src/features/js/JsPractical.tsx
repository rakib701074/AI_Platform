import { useEffect, useMemo, useRef, useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { html as htmlLang } from '@codemirror/lang-html'
import { css as cssLang } from '@codemirror/lang-css'
import { javascript } from '@codemirror/lang-javascript'
import { oneDark } from '@codemirror/theme-one-dark'
import { AlertTriangle, CheckCircle2, Circle, Eye, Play, RotateCcw, ShieldCheck } from 'lucide-react'
import { Badge, Btn, Card, CodeBlock, CopyBtn } from '../../components/common/ui'
import { useApp } from '../../lib/AppState'
import { allPassed, type CheckResult, type LessonProgress } from '../html/progress'
import { navigationLockdownActive, runSandbox, statusMessage, type LogLine, type RunResult } from './sandbox'
import { parseSourceKey, sourceKey } from './sandboxDoc'
import type { JsLesson, JsSource } from './types'

const WIDTHS = [{ label: '320', w: 320 }, { label: '390', w: 390 }, { label: '768', w: 768 }, { label: 'Full', w: 0 }]
type Tab = 'js' | 'html' | 'css'

export default function JsPractical({ lesson, progress, onProgress, initial }: {
  lesson: JsLesson; progress: LessonProgress | undefined; onProgress: (p: Partial<LessonProgress>) => void; initial?: JsSource
}) {
  const { theme, lang } = useApp()
  const L = (en: string, hi: string) => (lang === 'hi' ? hi : en)
  const start = initial ?? parseSourceKey(progress?.code) ?? lesson.practice.starter
  const [src, setSrc] = useState<JsSource>(start)
  const [tab, setTab] = useState<Tab>('js')
  const [width, setWidth] = useState(0)
  const [running, setRunning] = useState(false)
  const [logs, setLogs] = useState<LogLine[]>([])
  const [run, setRun] = useState<RunResult | null>(null)
  const [checked, setChecked] = useState<CheckResult[] | null>(null)
  const [checkedFor, setCheckedFor] = useState<string | null>(null)   // the exact code the shown results belong to
  const [showSol, setShowSol] = useState(false)
  const mount = useRef<HTMLDivElement>(null)
  const dispose = useRef<(() => void) | null>(null)
  const lockdown = useMemo(() => navigationLockdownActive(), [])
  const ext = useMemo(() => (tab === 'html' ? [htmlLang()] : tab === 'css' ? [cssLang()] : [javascript()]), [tab])
  const changedFromStarter = sourceKey(src) !== sourceKey(lesson.practice.starter)

  useEffect(() => { const t = setTimeout(() => onProgress({ code: sourceKey(src) }), 600); return () => clearTimeout(t) }, [src]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => dispose.current?.(), [])

  const execute = async () => {
    if (!lockdown || running) return
    dispose.current?.(); if (mount.current) mount.current.innerHTML = ''
    setRunning(true); setLogs([]); setRun(null); setChecked(null); setCheckedFor(sourceKey(src))
    const p = lesson.practice
    const common = { settleMs: p.settleMs, mocks: p.mocks, modules: p.modules }
    const [visible, hidden] = await Promise.all([
      runSandbox(src, { ...common, mount: mount.current, width: width || undefined, height: 280, onLog: (l) => setLogs((x) => [...x, l].slice(-300)), onDispose: (d) => { dispose.current = d } }),
      runSandbox(src, { ...common, checks: p.checks }),
    ])
    setLogs(visible.logs); setRun(visible)
    const results = p.checks.map((c) => ({ id: c.id, passed: hidden.status === 'ok' && hidden.checks.find((x) => x.id === c.id)?.passed === true }))
    setChecked(results)
    // Practical completion: every check passed on a run of the learner's own code that finished normally.
    if (hidden.status === 'ok' && visible.status !== 'timeout' && allPassed(results) && !progress?.practicePassed) onProgress({ practicePassed: true })
    setRunning(false)
  }
  const stale = !!checked && checkedFor !== sourceKey(src)   // derived while rendering: the code changed since the last run

  const reset = () => {
    if (changedFromStarter && !confirm(L('Replace your code with the starter?', 'Aapka code starter se badal jayega. Aage badhein?'))) return
    dispose.current?.(); if (mount.current) mount.current.innerHTML = ''
    setSrc(lesson.practice.starter); setLogs([]); setRun(null); setChecked(null)
  }
  const loadExample = (i: number) => {
    const ex = lesson.examples?.[i]; if (!ex) return
    if (changedFromStarter && !confirm(L('This replaces your code. Continue?', 'Ye aapka code badal dega. Aage badhein?'))) return
    setSrc({ html: ex.html ?? lesson.practice.starter.html, css: ex.css ?? lesson.practice.starter.css, js: ex.js })
  }
  const value = src[tab]
  const msg = run ? statusMessage(run.status) : null
  const passed = checked?.filter((r) => r.passed).length ?? 0

  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="green"><ShieldCheck size={11} className="mr-1" />{L('SANDBOXED: opaque origin, no network, 4s limit', 'SANDBOX: opaque origin, network nahi, 4s limit')}</Badge>
          <Badge tone="blue">{L('TASK CHECKS run YOUR code', 'TASK CHECKS aapke code par chalte hain')}</Badge>
          {lesson.practice.mocks?.fetch && <Badge tone="amber">{L('fetch = mock server (no real network)', 'fetch = mock server (asli network nahi)')}</Badge>}
          <Badge>{L('localStorage here is an in-memory shim', 'Yahan localStorage in-memory shim hai')}</Badge>
        </div>
        {!lockdown && <p role="alert" className="flex gap-2 rounded-lg bg-rose-500/10 p-2 text-sm text-rose-500"><AlertTriangle size={16} className="shrink-0" />{L('Running code is DISABLED: the page is missing its frame lockdown policy (CSP frame-src), so a sandboxed frame could contact other sites. This is a safety feature, not a bug.', 'Code chalana BAND hai: page mein frame lockdown policy (CSP frame-src) nahi hai, isliye sandbox frame doosri sites se baat kar sakta tha. Ye safety feature hai.')}</p>}
        <p className="text-sm"><b>Task:</b> {lesson.practice.task[lang]}</p>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <div role="tablist" aria-label="Editor" className="flex gap-1">{(['js', 'html', 'css'] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase ${tab === t ? 'grad-bg text-white' : 'border border-line bg-panel2'}`}>{t === 'js' ? 'JavaScript' : t}</button>)}</div>
              <Btn onClick={execute} disabled={running || !lockdown}><Play size={15} />{running ? L('Running…', 'Chal raha hai…') : L('Run', 'Run')}</Btn>
              <Btn variant="ghost" onClick={reset}><RotateCcw size={15} />Reset</Btn>
              <CopyBtn text={value} label="Copy code" />
              {lesson.examples && lesson.examples.length > 0 && (
                <select aria-label="Starter examples" defaultValue="" onChange={(e) => { if (e.target.value !== '') loadExample(+e.target.value); e.target.value = '' }} className="rounded-lg border border-line bg-panel px-2 py-1.5 text-xs">
                  <option value="" disabled>{L('Starter examples…', 'Starter examples…')}</option>{lesson.examples.map((e, i) => <option key={e.name} value={i}>{e.name}</option>)}</select>)}
            </div>
            <div className="overflow-hidden rounded-xl border border-line">
              <CodeMirror value={value} height="320px" theme={theme === 'dark' ? oneDark : 'light'} extensions={ext} onChange={(v) => setSrc((s) => ({ ...s, [tab]: v }))}
                aria-label={`${tab} editor`} basicSetup={{ lineNumbers: true, foldGutter: false }} />
            </div>
            <p className="text-xs text-muted">{L('Press Run to execute. Code never runs while you type. Top-level await is not available in classic scripts: wrap async code in an async function.', 'Run dabao. Typing ke dauran code nahi chalta. Classic script mein top-level await nahi chalta: async code ko async function mein rakho.')}</p>
          </div>
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Preview width"><span className="mr-1 text-xs font-bold uppercase text-muted">Preview</span>
              {WIDTHS.map((x) => <button key={x.label} onClick={() => setWidth(x.w)} aria-pressed={width === x.w} className={`rounded-lg px-2.5 py-1 text-xs ${width === x.w ? 'grad-bg text-white' : 'border border-line bg-panel2'}`}>{x.label}</button>)}</div>
            <div className="overflow-x-auto rounded-xl border border-line bg-white"><div ref={mount} className="min-h-16" />{!run && !running && <p className="p-3 text-sm text-gray-500">{L('Your page appears here after Run.', 'Run ke baad aapka page yahan dikhega.')}</p>}</div>
            <div className="rounded-xl border border-line bg-[#0b1026] p-2 font-mono text-xs text-slate-200" aria-label="Console" aria-live="polite">
              <div className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase text-slate-400"><span>Console</span>{run?.truncated && <span className="text-amber-400">{L('output truncated (300 lines / 20k chars)', 'output kaata gaya (300 lines / 20k chars)')}</span>}</div>
              <div className="max-h-44 overflow-y-auto">{logs.length === 0 && !run?.errors.length ? <span className="text-slate-500">{run ? L('(no console output)', '(console output nahi)') : '…'}</span> : logs.map((l, i) => <div key={i} className={l.l === 'error' ? 'text-rose-400' : l.l === 'warn' ? 'text-amber-300' : ''}>{'> '}{l.t}</div>)}
                {run?.errors.map((e, i) => <div key={'e' + i} className="text-rose-400">{L('Error', 'Error')}: {e}</div>)}</div>
            </div>
            {msg && <p role="alert" className="rounded-lg bg-amber-500/10 p-2 text-xs text-amber-500">{msg}</p>}
            {run && run.violations.length > 0 && <p className="rounded-lg bg-panel2 p-2 text-xs"><b>{L('Blocked by the sandbox', 'Sandbox ne roka')}:</b> {run.violations.join(', ')}. {L('This is intentional: the sandbox has no network and loads no external files.', 'Ye jaanboojhkar hai: sandbox mein network nahi aur external files load nahi hoti.')}</p>}
          </div>
        </div>
      </Card>

      <Card className="space-y-2 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2" aria-live="polite">
          <h3 className="font-bold">Task checks <span className="text-sm font-normal text-muted">{checked ? `${passed}/${checked.length}` : L('(press Run)', '(Run dabao)')}</span></h3>
          {progress?.practicePassed ? <Badge tone="green">{L('Task completed', 'Task poora hua')}</Badge> : <Badge tone="gray">{L('Not completed yet', 'Abhi pending')}</Badge>}
        </div>
        {stale && <p className="text-xs text-amber-500">{L('Your code changed since the last run. Press Run to check it again.', 'Last run ke baad code badla hai. Dobara check ke liye Run dabao.')}</p>}
        <ul className="space-y-1.5">{lesson.practice.checks.map((c, i) => {
          const ok = checked?.[i]?.passed
          return (
            <li key={c.id} className="flex items-start gap-2 text-sm">
              {ok ? <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-500" aria-label="passed" /> : <Circle size={17} className="mt-0.5 shrink-0 text-muted" aria-label="not yet" />}
              <span>{c.label[lang]}{checked && !ok && <span className="block text-xs text-muted">Hint: {c.hint[lang]}</span>}</span>
            </li>)
        })}</ul>
        <p className="text-xs text-muted">{L('Checks run your own program in a fresh sandbox and test its output, functions (with several inputs), DOM and events. Another valid solution passes too. They cannot judge style or design quality.', 'Checks aapke apne program ko naye sandbox mein chalakar output, functions (kai inputs ke saath), DOM aur events test karte hain. Koi aur valid solution bhi pass hota hai. Style ya design quality nahi parakhte.')}</p>
        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
          <Btn variant="ghost" onClick={() => { if (!showSol) { if (!confirm(L('Viewing the solution marks this lesson as "solution viewed". Try it yourself first. Show it?', 'Solution dekhne par "solution dekha" ka nishaan lagega. Pehle khud koshish karo. Dekhein?'))) return; onProgress({ solutionViewed: true }) } setShowSol(!showSol) }}><Eye size={15} />{showSol ? L('Hide solution', 'Solution chhupao') : L('Show solution', 'Solution dikhao')}</Btn>
          {progress?.solutionViewed && <Badge tone="amber">{L('Solution viewed', 'Solution dekha gaya')}</Badge>}
        </div>
        {showSol && <div className="space-y-2"><CodeBlock code={lesson.practice.solution.js} lang="js" />{lesson.practice.solution.html !== lesson.practice.starter.html && <CodeBlock code={lesson.practice.solution.html} lang="html" />}{lesson.practice.solution.css !== lesson.practice.starter.css && <CodeBlock code={lesson.practice.solution.css} lang="css" />}</div>}
      </Card>
    </div>
  )
}
