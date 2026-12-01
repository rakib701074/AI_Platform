import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Circle, Loader2, Play, Terminal } from 'lucide-react'
import { Badge, Btn, CopyBtn } from '../../components/common/ui'
import { useSharedFlags } from '../../hooks/useSharedFlags'
import { runHttpHead, runJs, runSqlDemo, type RunOutput } from '../../lib/runners'
import type { Command } from './courseTypes'
import { usePreviewBus } from './previewBus'

export default function CommandList({ lessonId, commands }: { lessonId: string; commands: Command[] }) {
  const [done, setFlag] = useSharedFlags('cmdDone')
  const [busy, setBusy] = useState<number | null>(null)
  const bus = usePreviewBus()
  const [outputs, setOutputs] = useState<Record<number, RunOutput>>({})

  const run = async (i: number, c: Command) => {
    if (!c.run || c.destructive) return
    setBusy(i)
    const out = c.run.kind === 'js' ? await runJs(c.run.code, c.run.timeoutMs) : c.run.kind === 'sql' ? runSqlDemo(c.run.sql) : await runHttpHead()
    setOutputs((o) => ({ ...o, [i]: out }))
    bus?.publish({ id: `${lessonId}:${i}`, title: c.cmd.length > 60 ? c.cmd.slice(0, 57) + '…' : c.cmd, kind: c.run.kind, ok: out.ok, lines: out.lines })
    setFlag(`${lessonId}:${i}`, true)
    setBusy(null)
  }

  return (
    <ol className="space-y-4">
      {commands.map((c, i) => {
        const key = `${lessonId}:${i}`
        const out = outputs[i]
        return (
          <li key={key} className="space-y-2 rounded-xl border border-line bg-bg p-3 text-sm">
            <div className="flex items-start gap-2">
              <button aria-label={done[key] ? 'Mark step not done' : 'Mark step done'} onClick={() => setFlag(key, !done[key])} className="mt-0.5 shrink-0">
                {done[key] ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Circle size={18} className="text-muted" />}
              </button>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-muted">STEP {i + 1}</span>
                  {c.destructive && <Badge tone="red">Destructive</Badge>}
                  <Badge tone={c.run ? 'green' : 'gray'}>{c.run ? 'Runs in browser' : 'Terminal only'}</Badge>
                </div>
                <div className="flex items-start justify-between gap-2 rounded-lg bg-[#0b1026] p-2">
                  <code className="min-w-0 flex-1 whitespace-pre-wrap break-all font-mono text-xs text-slate-200">$ {c.cmd}</code>
                  <CopyBtn text={c.run?.kind === 'js' ? c.run.code : c.run?.kind === 'sql' ? c.run.sql : c.cmd} label={c.run?.kind === 'js' || c.run?.kind === 'sql' ? 'Copy code' : 'Copy command'} />
                </div>
                <p><b>Purpose:</b> {c.purpose}</p>
                <div><span className="text-xs font-bold uppercase text-muted">Expected output</span>
                  <pre className="[overflow-wrap:anywhere] whitespace-pre-wrap rounded-lg bg-panel2 p-2 font-mono text-xs">{c.expected}</pre></div>
                {c.destructive && (
                  <p className="flex gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-xs text-rose-500"><AlertTriangle size={14} className="shrink-0" />{c.warning}</p>
                )}
                {c.run && !c.destructive && (
                  <div className="space-y-2">
                    <Btn onClick={() => run(i, c)} disabled={busy === i}>{busy === i ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}Run</Btn>
                    {c.runLabel && <p className="text-xs text-muted">{c.runLabel}</p>}
                    {out && (
                      <div><span className={`text-xs font-bold uppercase ${out.ok ? 'text-emerald-500' : 'text-rose-500'}`}>Actual output</span>
                        <pre className="[overflow-wrap:anywhere] whitespace-pre-wrap rounded-lg bg-[#0b1026] p-2 font-mono text-xs text-slate-200">{out.lines.join('\n') || '(no output)'}</pre></div>
                    )}
                  </div>
                )}
                {(!c.run || c.destructive) && (
                  <p className="flex gap-2 rounded-lg bg-panel2 p-2 text-xs text-muted"><Terminal size={14} className="shrink-0" />
                    Not executed in the browser. Open VS Code, press <b>Ctrl + `</b> to open the terminal, paste the command and press Enter, then tick this step.</p>
                )}
                {c.run && !c.destructive && c.cmd.startsWith('curl') && (
                  <p className="flex gap-2 rounded-lg bg-panel2 p-2 text-xs text-muted"><Terminal size={14} className="shrink-0" />The real <code>curl</code> command itself runs in your terminal; the button above only sends a HEAD request to this site.</p>
                )}
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
