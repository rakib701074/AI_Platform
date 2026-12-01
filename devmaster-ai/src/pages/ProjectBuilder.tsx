import { useState } from 'react'
import { Download, Sparkles } from 'lucide-react'
import { generate, TEMPLATES, toMarkdown, type Blueprint } from '../features/project-builder/generate'
import { Accordion, Btn, Card, CopyBtn, DemoBadge, Empty, PageHeader, Spinner } from '../components/common/ui'
import { useApp } from '../lib/AppState'
import { useLocalStorage } from '../hooks/useLocalStorage'

export default function ProjectBuilder() {
  const { log } = useApp()
  const [idea, setIdea] = useLocalStorage('builderIdea', TEMPLATES[0])
  const [bp, setBp] = useState<Blueprint | null>(null)
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(true)

  const run = () => {
    if (!idea.trim()) return
    setLoading(true); setBp(null)
    setTimeout(() => { setBp(generate(idea)); setLoading(false); log(`Generated project blueprint (demo)`) }, 700)
  }
  const download = () => {
    if (!bp) return
    const url = URL.createObjectURL(new Blob([toMarkdown(bp)], { type: 'text/markdown' }))
    const a = document.createElement('a'); a.href = url; a.download = 'blueprint.md'; a.click(); URL.revokeObjectURL(url)
  }

  return (
    <>
      <PageHeader title="AI Project Builder" icon={Sparkles} subtitle="Describe an idea, get a structured project blueprint" actions={<DemoBadge />} />
      <Card className="mb-4 space-y-3">
        <label htmlFor="idea" className="text-sm font-semibold">Your project idea</label>
        <textarea id="idea" value={idea} onChange={(e) => setIdea(e.target.value)} rows={3}
          className="w-full rounded-xl border border-line bg-bg p-3 text-sm outline-none focus:border-brand" placeholder="Create a School ERP with students, teachers, fees, attendance and exams." />
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((t, i) => <Btn key={i} variant="ghost" onClick={() => setIdea(t)}>{t.split(' with ')[0].replace(/^(Create|Build) (a |an )?/, '')}</Btn>)}
        </div>
        <Btn onClick={run} disabled={loading || !idea.trim()}><Sparkles size={15} />Generate Project</Btn>
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-500">
          DEMO: this blueprint is produced by local rule-based templates. No AI model is called. The real LLM will connect at <code>POST /api/ai/generate-project</code> on the planned Laravel backend (API key stored server-side only).
        </div>
      </Card>
      {loading && <Spinner label="Generating blueprint locally…" />}
      {!loading && !bp && <Empty icon={Sparkles} title="No blueprint yet" hint="Enter an idea and press Generate Project." />}
      {bp && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">{bp.name}</h2>
            <div className="flex gap-2"><Btn variant="ghost" onClick={() => setOpen(!open)}>{open ? 'Collapse all' : 'Expand all'}</Btn><CopyBtn text={toMarkdown(bp)} label="Copy Markdown" /><Btn variant="ghost" onClick={download}><Download size={14} />Download .md</Btn></div>
          </div>
          {bp.sections.map((s) => (
            <Accordion key={s.title + String(open)} title={s.title} defaultOpen={open}>
              <ul className="list-disc space-y-1 pl-5 text-sm">{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </Accordion>
          ))}
        </div>
      )}
    </>
  )
}
