import { useState } from 'react'
import { Pencil, Play } from 'lucide-react'
import { Badge, Btn, Card, CodeBlock } from '../../components/common/ui'
import { useApp } from '../../lib/AppState'
import { runSandbox, type RunResult } from './sandbox'
import type { JsLesson, JsSource } from './types'

// Each step's "expected output" is produced by really running the step's code in the sandbox when you press the button.
function StepRun({ lesson, js, html }: { lesson: JsLesson; js: string; html?: string }) {
  const { lang } = useApp()
  const [res, setRes] = useState<RunResult | null>(null)
  const [busy, setBusy] = useState(false)
  const go = async () => { setBusy(true); setRes(await runSandbox({ html: html ?? '', css: '', js }, { mocks: lesson.practice.mocks, modules: lesson.practice.modules, settleMs: lesson.practice.settleMs })); setBusy(false) }
  return (
    <div className="space-y-1">
      <Btn variant="ghost" onClick={go} disabled={busy}><Play size={14} />{busy ? '…' : lang === 'hi' ? 'Is step ko asli mein chalao' : 'Run this step for real'}</Btn>
      {res && <pre className="whitespace-pre-wrap rounded-lg bg-[#0b1026] p-2 font-mono text-xs text-slate-200" aria-label="Real output">{[...res.logs.map((l) => l.t), ...res.errors.map((e) => `Error: ${e}`)].join('\n') || '(no output)'}</pre>}
    </div>
  )
}

export default function JsShowMe({ lesson, onTry }: { lesson: JsLesson; onTry: (s: JsSource) => void }) {
  const { lang } = useApp()
  return (
    <div className="space-y-4">
      <Card className="p-4 text-sm"><p>{lang === 'hi' ? 'Har step mein: kya karna hai, code, aur expected output. "Asli mein chalao" dabane par code sandbox mein sach mein chalta hai.' : 'Each step shows what to do, the code, and the expected output. Pressing "Run this step for real" executes the code in the sandbox.'}</p></Card>
      <ol className="space-y-4">
        {lesson.showMe.steps.map((s, i) => (
          <li key={i}>
            <Card className="space-y-3 p-4">
              <div className="flex items-start gap-3"><span className="grad-bg grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white">{i + 1}</span>
                <div className="min-w-0 flex-1"><h3 className="font-bold">{s.title[lang]}</h3><p className="text-sm text-muted">{s.doIt[lang]}</p></div></div>
              <div className="grid gap-3 lg:grid-cols-2">
                <div className="min-w-0 space-y-2">
                  {s.html && <><div className="text-xs font-bold uppercase text-muted">HTML</div><CodeBlock code={s.html} lang="html" /></>}
                  <div className="text-xs font-bold uppercase text-muted">JavaScript</div><CodeBlock code={s.js} lang="js" />
                  <Btn variant="ghost" onClick={() => onTry({ html: s.html ?? lesson.practice.starter.html, css: lesson.practice.starter.css, js: s.js })}><Pencil size={14} />{lang === 'hi' ? 'Ye code editor mein try karo' : 'Try this code in the editor'}</Btn>
                </div>
                <div className="min-w-0 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted">Expected output<Badge tone="green">real run</Badge></div>
                  <StepRun lesson={lesson} js={s.js} html={s.html} />
                  <p className="text-sm"><b>{lang === 'hi' ? 'Dikhna chahiye' : 'You should see'}:</b> {s.expected[lang]}</p>
                </div>
              </div>
            </Card>
          </li>
        ))}
      </ol>
      <Card className="space-y-2 p-4">
        <h3 className="font-bold">{lang === 'hi' ? 'Common errors aur troubleshooting' : 'Common errors and troubleshooting'}</h3>
        <ul className="space-y-2 text-sm">{lesson.showMe.troubleshooting.map((m, i) => <li key={i} className="rounded-lg bg-panel2 p-2"><b>{m.problem[lang]}</b><br /><span className="text-muted">{m.fix[lang]}</span></li>)}</ul>
      </Card>
    </div>
  )
}
