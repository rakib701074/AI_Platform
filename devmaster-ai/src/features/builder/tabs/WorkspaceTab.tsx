import { useMemo, useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { javascript } from '@codemirror/lang-javascript'
import { oneDark } from '@codemirror/theme-one-dark'
import { AlertTriangle, FileCode2, Folder } from 'lucide-react'
import { Badge, Btn, Card, CodeBlock, CopyBtn } from '../../../components/common/ui'
import { useApp } from '../../../lib/AppState'
import { aiPrompt, commandsFor, fileContent, fileTree, generated, gitFlow, slices } from '../codegen'
import { activeStack } from '../generate'
import type { Project, Updater } from '../types'

export default function WorkspaceTab({ p, update }: { p: Project; update: Updater }) {
  const { theme } = useApp()
  const tree = useMemo(() => fileTree(p), [p])
  const [path, setPath] = useState(tree[0])
  const [sliceId, setSliceId] = useState('s0')
  const [resetN, setResetN] = useState(0)
  const cur = tree.includes(path) ? path : tree[0]
  const f = fileContent(p, cur)
  const sl = slices(p)
  const slice = sl.find((s) => s.id === sliceId) ?? sl[0]
  const st = activeStack(p)
  const edited = p.files[cur] !== undefined
  const ext = useMemo(() => (f.lang === 'ts' ? [javascript({ typescript: true, jsx: true })] : []), [f.lang])
  const dirs = [...new Set(tree.map((x) => x.split('/').slice(0, -1).join('/')))]

  return (
    <div className="space-y-4">
      <Card className="space-y-1 text-sm"><div className="flex items-center gap-2"><h3 className="font-bold">Project file structure and code</h3><Badge tone="amber">TEMPLATE-GENERATED - not executed</Badge></div>
        <p className="text-muted">Stack: {st.name}. Files are generated text you copy into your own editor. Edits here are saved in this browser only. {st.family === 'other' && 'Starter code is planned for this stack: structure and docs only.'}</p></Card>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <Card className="max-h-[480px] space-y-1 overflow-y-auto p-3 text-xs">
          {dirs.map((d) => (<div key={d || 'root'}>
            {d && <div className="mt-1 flex items-center gap-1 font-semibold text-muted"><Folder size={12} />{d}/</div>}
            {tree.filter((x) => x.split('/').slice(0, -1).join('/') === d).map((x) => (
              <button key={x} onClick={() => setPath(x)} className={`flex w-full items-center gap-1 rounded px-2 py-1 text-left ${cur === x ? 'bg-brand/15 text-brand' : 'hover:bg-panel2'}`}><FileCode2 size={12} className="shrink-0" /><span className="truncate">{x.split('/').pop()}</span>{p.files[x] !== undefined && <span className="text-amber-500">*</span>}</button>))}
          </div>))}
        </Card>
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2"><code className="text-sm">{cur}</code>
            <div className="flex gap-2"><CopyBtn text={f.code} label="Copy file" />{edited && <Btn variant="ghost" onClick={() => { update((c) => { const n = { ...c.files }; delete n[cur]; return { files: n } }); setResetN((x) => x + 1) }}>Reset to generated</Btn>}</div></div>
          <div className="overflow-hidden rounded-xl border border-line"><CodeMirror key={`${cur}:${resetN}`} value={f.code} height="380px" theme={theme === 'dark' ? oneDark : 'light'} extensions={ext}
            onChange={(v) => { if (v !== generated(p, cur)) update((c) => ({ files: { ...c.files, [cur]: v } })) }} /></div>
        </div>
      </div>

      <Card className="space-y-3"><h3 className="font-bold">Terminal commands (copy and run in your own terminal)</h3>
        <p className="text-xs text-muted">This app never runs these. Destructive commands are flagged and need your own explicit decision; check you are on a local throwaway database first.</p>
        <ol className="space-y-3">{commandsFor(p).map((c, i) => (
          <li key={i} className="space-y-1 rounded-xl border border-line bg-bg p-3 text-sm">
            <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-bold text-muted">STEP {i + 1}</span>{c.destructive && <Badge tone="red">Destructive - approval required</Badge>}</div>
            <div className="flex items-start justify-between gap-2 rounded-lg bg-[#0b1026] p-2"><code className="min-w-0 flex-1 whitespace-pre-wrap break-all font-mono text-xs text-slate-200">$ {c.cmd}</code><CopyBtn text={c.cmd} label="Copy command" /></div>
            <p>{c.purpose}</p><p className="text-xs text-muted">Expected: {c.expected}</p>
            {c.destructive && <p className="flex gap-2 text-xs text-rose-500"><AlertTriangle size={14} className="shrink-0" />Deletes data. Never run on production. Only run it if you understand what it removes.</p>}
          </li>))}</ol></Card>

      <Card className="space-y-3"><h3 className="font-bold">Git / GitHub workflow and AI assistance (per slice)</h3>
        <select value={slice.id} onChange={(e) => setSliceId(e.target.value)} aria-label="Slice" className="max-w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm">{sl.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-2">
          <div><p className="mb-1 text-sm font-semibold">Git steps</p><CodeBlock code={gitFlow(slice).join('\n')} lang="bash" /><p className="mt-1 text-xs text-muted">PR checklist: tests pass, slice verified, no secrets committed, docs updated.</p></div>
          <div><p className="mb-1 text-sm font-semibold">AI prompt for this slice <Badge tone="amber">no AI model is called</Badge></p><CodeBlock code={aiPrompt(p, slice)} lang="prompt" />
            <p className="mt-1 text-xs text-muted">Paste into your own AI assistant. A built-in assistant needs a secure backend that holds the provider key; that is planned, not built.</p></div>
        </div></Card>
    </div>
  )
}
