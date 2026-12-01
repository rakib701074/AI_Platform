import { Fragment, useMemo } from 'react'
import { Download, FileText, Printer } from 'lucide-react'
import { Btn, Card, CopyBtn, PageHeader } from '../components/common/ui'
import { useLocalStorage } from '../hooks/useLocalStorage'

const SAMPLE = `# Project Notes

## Goal
Build a **School ERP** with students, fees and attendance.

## Checklist
- Design database
- Build login
- Add fee receipts

## Commands
\`\`\`
php artisan migrate
npm run dev
\`\`\`
`

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const inline = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>')

// Minimal Markdown -> HTML (escaped first, so user text cannot inject markup)
export function mdToHtml(md: string): string {
  const out: string[] = []
  let code = false, list = false
  for (const line of md.split('\n')) {
    if (line.startsWith('```')) { out.push(code ? '</pre>' : '<pre>'); code = !code; continue }
    if (code) { out.push(esc(line)); continue }
    const li = line.match(/^[-*]\s+(.*)/)
    if (li) { if (!list) { out.push('<ul>'); list = true } out.push(`<li>${inline(li[1])}</li>`); continue }
    if (list) { out.push('</ul>'); list = false }
    const h = line.match(/^(#{1,3})\s+(.*)/)
    if (h) out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`)
    else if (line.trim()) out.push(`<p>${inline(line)}</p>`)
  }
  if (list) out.push('</ul>')
  if (code) out.push('</pre>')
  return out.join('\n')
}

export default function Documentation() {
  const [md, setMd] = useLocalStorage('docNotes', SAMPLE)
  const html = useMemo(() => mdToHtml(md), [md])

  const pdf = () => {
    const w = window.open('', '_blank')
    if (!w) { alert('Pop-up blocked. Allow pop-ups to export, then choose "Save as PDF" in the print dialog.'); return }
    w.document.write(`<!doctype html><title>Notes</title><style>body{font-family:system-ui;max-width:720px;margin:2rem auto;line-height:1.55}pre{background:#f3f4f6;padding:1rem;border-radius:8px}code{background:#f3f4f6;padding:0 4px}</style>${html}`)
    w.document.close(); w.focus(); setTimeout(() => w.print(), 300)
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }))
    const a = document.createElement('a'); a.href = url; a.download = 'notes.md'; a.click(); URL.revokeObjectURL(url)
  }

  return (
    <>
      <PageHeader title="Documentation & PDF" icon={FileText} subtitle="Write Markdown notes (saved locally) and export them as PDF" />
      <div className="mb-3 flex flex-wrap gap-2">
        <Btn onClick={pdf}><Printer size={14} />Export PDF (print dialog)</Btn>
        <Btn variant="ghost" onClick={download}><Download size={14} />Download .md</Btn>
        <CopyBtn text={md} label="Copy Markdown" />
        <Btn variant="ghost" onClick={() => setMd(SAMPLE)}>Load sample</Btn>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <textarea value={md} onChange={(e) => setMd(e.target.value)} aria-label="Markdown editor" spellCheck={false}
          className="h-[60vh] w-full rounded-2xl border border-line bg-panel p-4 font-mono text-sm outline-none focus:border-brand" />
        <Card className="h-[60vh] overflow-y-auto">
          <Fragment><div className="space-y-2 text-sm [&_code]:rounded [&_code]:bg-panel2 [&_code]:px-1 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-[#0b1026] [&_pre]:p-3 [&_pre]:text-slate-200"
            dangerouslySetInnerHTML={{ __html: html }} /></Fragment>
        </Card>
      </div>
    </>
  )
}
