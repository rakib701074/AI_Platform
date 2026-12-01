import { useState } from 'react'
import { CheckCircle2, Lightbulb, Play, XCircle } from 'lucide-react'
import { Btn } from '../../components/common/ui'
import { useSharedFlags } from '../../hooks/useSharedFlags'
import { runJs, runSqlDemo, type RunOutput } from '../../lib/runners'
import type { Practice } from './courseTypes'
import { usePreviewBus } from './previewBus'

export default function PracticeBox({ lessonId, practice }: { lessonId: string; practice: Practice }) {
  const [done, setFlag] = useSharedFlags('practiceDone')
  const [code, setCode] = useState(practice.runner?.starter ?? '')
  const [out, setOut] = useState<RunOutput | null>(null)
  const [passed, setPassed] = useState<boolean | null>(null)
  const [hint, setHint] = useState(false)
  const r = practice.runner
  const bus = usePreviewBus()

  const run = async () => {
    if (!r) return
    const res = r.kind === 'js' ? await runJs(code) : runSqlDemo(code)
    const ok = res.ok && r.check(res.lines)
    setOut(res); setPassed(ok)
    bus?.publish({ id: `${lessonId}:practice`, title: 'Practice exercise', kind: 'practice', ok, lines: res.lines })
    if (ok) setFlag(lessonId, true)
  }

  return (
    <div className="space-y-3 text-sm">
      <p><b>Task:</b> {practice.task}</p>
      <div><span className="text-xs font-bold uppercase text-muted">Expected output</span>
        <pre className="[overflow-wrap:anywhere] whitespace-pre-wrap rounded-lg bg-panel2 p-2 font-mono text-xs">{practice.expected}</pre></div>
      {r ? (
        <>
          <textarea value={code} onChange={(e) => setCode(e.target.value)} rows={6} spellCheck={false} aria-label="Practice editor"
            className="w-full rounded-xl border border-line bg-[#0b1026] p-3 font-mono text-xs text-slate-200 outline-none focus:border-brand" />
          <div className="flex flex-wrap gap-2">
            <Btn onClick={run}><Play size={14} />Run & check</Btn>
            <Btn variant="ghost" onClick={() => { setCode(r.starter); setOut(null); setPassed(null) }}>Reset</Btn>
          </div>
          {out && <pre className="[overflow-wrap:anywhere] whitespace-pre-wrap rounded-lg bg-[#0b1026] p-2 font-mono text-xs text-slate-200">{out.lines.join('\n') || '(no output)'}</pre>}
          {passed === true && <p className="flex items-center gap-2 text-emerald-500"><CheckCircle2 size={16} />Correct! Output matches the expected result.</p>}
          {passed === false && <p className="flex items-center gap-2 text-rose-500"><XCircle size={16} />Not quite yet - compare with the expected output and try again.</p>}
        </>
      ) : (
        <label className="flex items-center gap-2"><input type="checkbox" className="accent-brand" checked={!!done[lessonId]} onChange={() => setFlag(lessonId, !done[lessonId])} />
          I ran this in my terminal and got the expected output (self-check, this exercise cannot run in the browser)</label>
      )}
      <Btn variant="ghost" onClick={() => setHint(!hint)}><Lightbulb size={14} />{hint ? 'Hide hint' : 'Show hint'}</Btn>
      {hint && <p className="rounded-lg bg-amber-500/10 p-2 text-xs text-amber-500">{practice.hint}</p>}
      {done[lessonId] && <p className="text-xs text-emerald-500">Practice completed (saved).</p>}
    </div>
  )
}
