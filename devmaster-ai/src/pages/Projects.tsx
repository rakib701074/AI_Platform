import { useState } from 'react'
import { Rocket } from 'lucide-react'
import { PROJECTS, type Project } from '../data/projects'
import { Badge, Btn, Card, Modal, PageHeader } from '../components/common/ui'
import { useApp } from '../lib/AppState'

const tone = { Beginner: 'green', Intermediate: 'amber', Advanced: 'red' } as const

export default function Projects() {
  const [open, setOpen] = useState<Project | null>(null)
  const { bookmarks, toggleBookmark, log } = useApp()
  return (
    <>
      <PageHeader title="Real-World Projects" icon={Rocket} subtitle="8 portfolio-grade project blueprints (roadmaps and modules; full builds are planned)" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PROJECTS.map((p) => (
          <Card key={p.id} className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2"><h3 className="font-bold">{p.name}</h3><Badge tone={tone[p.difficulty]}>{p.difficulty}</Badge></div>
            <p className="text-sm text-muted">{p.desc}</p>
            <div className="flex flex-wrap gap-1">{p.stack.map((s) => <Badge key={s} tone="blue">{s}</Badge>)}</div>
            <p className="text-xs text-muted">Modules: {p.modules.join(' - ')}</p>
            <div className="mt-auto flex gap-2 pt-1">
              <Btn onClick={() => { setOpen(p); log(`Viewed project: ${p.name}`) }}>View Project</Btn>
              <Btn variant="ghost" onClick={() => toggleBookmark(p.id)}>{bookmarks.includes(p.id) ? 'Bookmarked' : 'Bookmark'}</Btn>
            </div>
          </Card>
        ))}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.name ?? ''} wide>
        {open && (
          <div className="space-y-4 text-sm">
            <p>{open.desc}</p>
            <div className="flex flex-wrap gap-1">{open.stack.map((s) => <Badge key={s} tone="blue">{s}</Badge>)}<Badge tone={tone[open.difficulty]}>{open.difficulty}</Badge></div>
            <div><h4 className="mb-1 font-semibold">Modules</h4><ul className="grid gap-1 sm:grid-cols-2">{open.modules.map((m) => <li key={m} className="rounded-lg bg-panel2 px-3 py-1.5">{m}</li>)}</ul></div>
            <div><h4 className="mb-1 font-semibold">Project roadmap</h4>
              <ol className="space-y-1">{open.roadmap.map((r, i) => <li key={r} className="flex gap-2"><span className="grad-bg grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white">{i + 1}</span>{r}</li>)}</ol></div>
            <p className="text-xs text-muted">Tip: paste this idea into the AI Project Builder to generate a full blueprint.</p>
          </div>
        )}
      </Modal>
    </>
  )
}
