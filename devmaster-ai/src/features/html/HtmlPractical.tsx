import { useEffect, useMemo, useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { html } from '@codemirror/lang-html'
import { oneDark } from '@codemirror/theme-one-dark'
import { CheckCircle2, Circle, Eye, Play, RotateCcw } from 'lucide-react'
import { Badge, Btn, Card, CodeBlock, CopyBtn } from '../../components/common/ui'
import { useApp } from '../../lib/AppState'
import { parseHtml } from './domModel'
import { allPassed, runChecks, type LessonProgress } from './progress'
import type { HtmlLesson } from './types'

const ext = [html()]
// Scripts and inline event handlers only run when the learner presses Run, so a typo like an endless loop cannot freeze the page while typing.
const risky = (s: string) => /<script|\son[a-z]+\s*=/i.test(s)

export default function HtmlPractical({ lesson, progress, onProgress, initialCode }: {
  lesson: HtmlLesson; progress: LessonProgress | undefined; onProgress: (p: Partial<LessonProgress>) => void; initialCode?: string
}) {
  const { theme, lang } = useApp()
  const [code, setCode] = useState(initialCode ?? progress?.code ?? lesson.practice.starter)
  // Code without scripts previews live. Code with scripts or handlers shows what the learner last ran (the lesson's own starter counts as trusted).
  const [manual, setManual] = useState<string | null>(risky(code) && code !== lesson.practice.starter ? null : code)
  const [ran, setRan] = useState(0)
  const [showSol, setShowSol] = useState(false)
  const [debounced, setDebounced] = useState(code)

  useEffect(() => { const t = setTimeout(() => setDebounced(code), 350); return () => clearTimeout(t) }, [code])
  const src = !risky(debounced) ? debounced : (manual ?? '')
  useEffect(() => { const t = setTimeout(() => onProgress({ code: debounced }), 600); return () => clearTimeout(t) }, [debounced]) // eslint-disable-line react-hooks/exhaustive-deps

  // The checks read the learner's code with the browser's HTML parser. They never execute scripts.
  const results = useMemo(() => runChecks(lesson, parseHtml(debounced), debounced), [lesson, debounced])
  const done = allPassed(results)
  useEffect(() => { if (done && !progress?.practicePassed) onProgress({ practicePassed: true }) }, [done]) // eslint-disable-line react-hooks/exhaustive-deps

  const passedCount = results.filter((r) => r.passed).length
  const pending = risky(code) && manual !== code

  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="green">{lang === 'hi' ? 'BROWSER SANDBOX: asli execution' : 'BROWSER SANDBOX: real execution'}</Badge>
          <Badge tone="blue">{lang === 'hi' ? 'TASK CHECKS: browser ke HTML parser se' : 'TASK CHECKS: read with the browser\'s HTML parser'}</Badge>
          <Badge>{lang === 'hi' ? 'Koi simulation nahi' : 'Nothing here is simulated'}</Badge>
        </div>
        <p className="text-sm"><b>{lang === 'hi' ? 'Task' : 'Task'}:</b> {lesson.practice.task[lang]}</p>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Btn onClick={() => { setManual(code); setRan((n) => n + 1) }}><Play size={15} />Run</Btn>
              <Btn variant="ghost" onClick={() => { if (code === lesson.practice.starter || confirm(lang === 'hi' ? 'Aapka code starter se badal jayega. Aage badhein?' : 'Replace your code with the starter?')) { setCode(lesson.practice.starter); setManual(lesson.practice.starter); setRan((n) => n + 1) } }}><RotateCcw size={15} />Reset</Btn>
              <CopyBtn text={code} label="Copy code" />
            </div>
            <div className="overflow-hidden rounded-xl border border-line">
              <CodeMirror value={code} height="340px" theme={theme === 'dark' ? oneDark : 'light'} extensions={ext} onChange={setCode} aria-label="HTML editor" basicSetup={{ lineNumbers: true, foldGutter: false }} />
            </div>
            {pending && <p className="rounded-lg bg-amber-500/10 p-2 text-xs text-amber-500">{lang === 'hi' ? 'Code mein script ya event handler hai: Run dabane par hi chalega.' : 'Your code contains a script or event handler: it only runs when you press Run.'}</p>}
          </div>
          <div className="min-w-0 space-y-2">
            <div className="text-xs font-bold uppercase text-muted">{lang === 'hi' ? 'Live preview (sandboxed iframe)' : 'Live preview (sandboxed iframe)'}</div>
            <div className="h-[340px] overflow-hidden rounded-xl border border-line bg-white">
              <iframe key={ran} title="Live preview" sandbox="allow-scripts" srcDoc={src} className="h-full w-full" />
            </div>
            <p className="text-xs text-muted">{lang === 'hi' ? 'Sandbox: alag origin, forms submit nahi hote, popups band. Aapke app data tak pahunch nahi.' : 'Sandboxed: separate origin, forms cannot submit, popups blocked, no access to your app data.'}</p>
          </div>
        </div>
      </Card>

      <Card className="space-y-2 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2" aria-live="polite">
          <h3 className="font-bold">{lang === 'hi' ? 'Task checks' : 'Task checks'} <span className="text-sm font-normal text-muted">{passedCount}/{results.length}</span></h3>
          {progress?.practicePassed ? <Badge tone="green">{lang === 'hi' ? 'Task poora hua' : 'Task completed'}</Badge> : <Badge tone="gray">{lang === 'hi' ? 'Abhi pending' : 'Not completed yet'}</Badge>}
        </div>
        <ul className="space-y-1.5">
          {lesson.practice.checks.map((c, i) => {
            const ok = results[i]?.passed
            return (
              <li key={c.id} className="flex items-start gap-2 text-sm">
                {ok ? <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-500" aria-label="passed" /> : <Circle size={17} className="mt-0.5 shrink-0 text-muted" aria-label="not yet" />}
                <span><span className={ok ? '' : 'text-fg'}>{c.label[lang]}</span>{!ok && <span className="block text-xs text-muted">{lang === 'hi' ? 'Hint' : 'Hint'}: {c.hint[lang]}</span>}</span>
              </li>
            )
          })}
        </ul>
        <p className="text-xs text-muted">{lang === 'hi' ? 'Checks sirf HTML ka structure dekhte hain. Ye design ya visual quality nahi parakh sakte.' : 'Checks inspect HTML structure only. They cannot judge design or visual quality.'}</p>
        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
          <Btn variant="ghost" onClick={() => { if (!showSol) { if (!confirm(lang === 'hi' ? 'Solution dekhne par is lesson par "solution dekha" ka nishaan lagega. Pehle khud koshish karo. Dekhein?' : 'Viewing the solution marks this lesson as "solution viewed". Try it yourself first. Show it?')) return; onProgress({ solutionViewed: true }) } setShowSol(!showSol) }}><Eye size={15} />{showSol ? (lang === 'hi' ? 'Solution chhupao' : 'Hide solution') : (lang === 'hi' ? 'Solution dikhao' : 'Show solution')}</Btn>
          {progress?.solutionViewed && <Badge tone="amber">{lang === 'hi' ? 'Solution dekha gaya' : 'Solution viewed'}</Badge>}
        </div>
        {showSol && <CodeBlock code={lesson.practice.solution} lang="html" />}
      </Card>
    </div>
  )
}
