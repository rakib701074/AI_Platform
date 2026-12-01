import { Bookmark, BookmarkCheck, CheckCircle2, Circle } from 'lucide-react'
import { ACADEMY } from '../data/academy'
import { navByPath } from '../data/navLookup'
import { Accordion, Badge, Btn, Card, CodeBlock, PageHeader, ProgressBar } from '../components/common/ui'
import { useApp } from '../lib/AppState'

export default function Academy({ path }: { path: string }) {
  const cfg = ACADEMY[path]
  const { completed, toggleLesson, bookmarks, toggleBookmark } = useApp()
  const nav = navByPath(path)
  const lessons = cfg.sections.flatMap((s) => s.lessons)
  const done = lessons.filter((l) => completed.includes(l.id)).length
  return (
    <>
      <PageHeader title={cfg.title} subtitle={cfg.subtitle} icon={nav?.icon} />
      <Card className="mb-5 space-y-3">
        <div className="flex items-center justify-between text-sm"><span>Section progress</span><span className="text-muted">{done}/{lessons.length} lessons</span></div>
        <ProgressBar value={(done / lessons.length) * 100} />
        <div className="flex flex-wrap gap-1"><span className="mr-1 text-xs text-muted">Tools:</span>{cfg.tools.map((t) => <Badge key={t} tone="blue">{t}</Badge>)}</div>
      </Card>
      <div className="space-y-6">
        {cfg.sections.map((s) => (
          <section key={s.title}>
            <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-muted">{s.title}</h2>
            <div className="space-y-2">
              {s.lessons.map((l, i) => (
                <Accordion key={l.id} defaultOpen={i === 0 && s === cfg.sections[0]}
                  title={<span className="flex items-center gap-2">{completed.includes(l.id) ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Circle size={16} className="text-muted" />}{l.title}</span>}>
                  <div className="space-y-3 text-sm">
                    <p>{l.body}</p>
                    {l.code && <CodeBlock code={l.code} lang={l.lang} />}
                    <div className="flex flex-wrap gap-2">
                      <Btn onClick={() => toggleLesson(l.id, l.title)}>{completed.includes(l.id) ? 'Completed - undo' : 'Mark as complete'}</Btn>
                      <Btn variant="ghost" onClick={() => toggleBookmark(l.id)}>{bookmarks.includes(l.id) ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}Bookmark</Btn>
                    </div>
                  </div>
                </Accordion>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
