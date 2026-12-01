import { useEffect, useMemo, useRef, useState } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { html } from '@codemirror/lang-html'
import { javascript } from '@codemirror/lang-javascript'
import { sql } from '@codemirror/lang-sql'
import { oneDark } from '@codemirror/theme-one-dark'
import { AlertTriangle, Play, RotateCcw, Terminal } from 'lucide-react'
import { EXERCISES, LANGS, SAMPLES, type Lang } from '../features/coding-lab/samples'
import { Badge, Btn, Card, CopyBtn, PageHeader } from '../components/common/ui'
import { useApp } from '../lib/AppState'

const MSG = 'devmaster-console'

function consoleDoc(code: string) {
  const safe = code.replace(/<\/script/gi, '<\\/script')
  return `<!doctype html><html><body><script>
const send = (type, args) => parent.postMessage({ src: '${MSG}', type, text: args.map(a => { try { return typeof a === 'string' ? a : JSON.stringify(a) } catch (e) { return String(a) } }).join(' ') }, '*')
console.log = (...a) => send('log', a); console.error = (...a) => send('error', a); console.warn = (...a) => send('warn', a)
window.onerror = (m) => { send('error', [String(m)]); return true }
try {
${safe}
} catch (e) { send('error', [String(e)]) }
<\/script></body></html>`
}

export default function CodingLab() {
  const { theme, log } = useApp()
  const [lang, setLang] = useState<Lang>('html')
  const [codes, setCodes] = useState<Record<Lang, string>>(() => ({ ...SAMPLES }))
  const [srcDoc, setSrcDoc] = useState('')
  const [out, setOut] = useState<{ type: string; text: string }[]>([])
  const [note, setNote] = useState('')
  const frame = useRef<HTMLIFrameElement>(null)
  const info = LANGS.find((l) => l.id === lang)!
  const code = codes[lang]

  useEffect(() => {
    const h = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.data?.src !== MSG) return
      setOut((o) => [...o, { type: e.data.type, text: e.data.text }])
    }
    window.addEventListener('message', h)
    return () => window.removeEventListener('message', h)
  }, [])

  const ext = useMemo(() => (lang === 'html' ? [html()] : lang === 'sql' ? [sql()] : [javascript()]), [lang])

  const run = () => {
    setOut([]); setNote('')
    if (!info.runnable) {
      setSrcDoc('')
      setNote(`${lang.toUpperCase()} is not executed in the browser and no sandbox is connected. This is a DEMO editor only. Run it locally in VS Code / terminal${lang === 'sql' ? ', or use the MySQL Database Lab for in-browser sample queries.' : '.'}`)
      return
    }
    setSrcDoc(lang === 'html' ? code : consoleDoc(code))
    log(`Ran ${lang} in Live Coding Lab`)
  }

  return (
    <>
      <PageHeader title="Live Coding Lab" icon={Terminal} subtitle="Edit and run HTML, CSS and JavaScript safely in a sandboxed iframe" />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select value={lang} onChange={(e) => { setLang(e.target.value as Lang); setSrcDoc(''); setOut([]); setNote('') }} aria-label="Language"
          className="rounded-lg border border-line bg-panel px-3 py-2 text-sm">
          {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
        </select>
        <Btn onClick={run}><Play size={14} />Run</Btn>
        <Btn variant="ghost" onClick={() => { setCodes({ ...codes, [lang]: SAMPLES[lang] }); setSrcDoc(''); setOut([]); setNote('') }}><RotateCcw size={14} />Reset</Btn>
        <CopyBtn text={code} label="Copy code" />
        {!info.runnable && <Badge tone="amber">DEMO - not executed</Badge>}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-line">
          <CodeMirror value={code} height="420px" theme={theme === 'dark' ? oneDark : 'light'} extensions={ext}
            onChange={(v) => setCodes((c) => ({ ...c, [lang]: v }))} />
        </div>
        <div className="flex flex-col gap-3">
          <div className="h-[260px] overflow-hidden rounded-xl border border-line bg-white">
            {srcDoc ? <iframe ref={frame} title="Preview" sandbox="allow-scripts" srcDoc={srcDoc} className="h-full w-full" />
              : <div className="grid h-full place-items-center bg-panel p-4 text-center text-sm text-muted">Press Run to see the preview / output</div>}
          </div>
          <Card className="h-[148px] overflow-y-auto p-3 font-mono text-xs">
            <div className="mb-1 text-[10px] font-bold uppercase text-muted">Output</div>
            {note && <p className="flex gap-2 text-amber-500"><AlertTriangle size={14} className="shrink-0" />{note}</p>}
            {!note && out.length === 0 && <span className="text-muted">{lang === 'html' ? 'HTML runs in the preview above; console.log output appears here only in JavaScript mode.' : 'console output appears here.'}</span>}
            {out.map((o, i) => <div key={i} className={o.type === 'error' ? 'text-rose-500' : o.type === 'warn' ? 'text-amber-500' : ''}>{'> '}{o.text}</div>)}
          </Card>
        </div>
      </div>
      <h2 className="mb-2 mt-6 text-sm font-bold uppercase tracking-wider text-muted">Example exercises</h2>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {EXERCISES.map((e) => (
          <Card key={e.title} className="flex flex-col gap-2">
            <h4 className="font-semibold">{e.title}</h4><p className="text-xs text-muted">{e.goal}</p>
            <Btn className="mt-auto" variant="ghost" onClick={() => { setLang(e.lang); setCodes((c) => ({ ...c, [e.lang]: e.code })); setSrcDoc(''); setOut([]); setNote('') }}>Load exercise</Btn>
          </Card>
        ))}
      </div>
    </>
  )
}
