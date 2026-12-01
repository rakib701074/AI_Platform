import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Award, Bookmark } from 'lucide-react'
import { ALL_LESSONS, lessonTitle } from '../data/lessons'
import { ALL_TOPICS } from '../data/roadmap'
import { PROJECTS } from '../data/projects'
import { Badge, Btn, Card, DemoBadge, Empty, Modal, PageHeader, ProgressBar } from '../components/common/ui'
import { useApp } from '../lib/AppState'

export default function Progress() {
  const { completed, bookmarks, toggleBookmark, userName } = useApp()
  const [cert, setCert] = useState<string | null>(null)

  const cats = useMemo(() => {
    const m = new Map<string, { total: number; done: number }>()
    ALL_LESSONS.forEach((l) => {
      const e = m.get(l.category) ?? { total: 0, done: 0 }
      e.total++; if (completed.includes(l.id)) e.done++
      m.set(l.category, e)
    })
    return [...m.entries()].map(([name, v]) => ({ name, ...v, pct: Math.round((v.done / v.total) * 100) }))
  }, [completed])

  const bmName = (id: string) => ALL_TOPICS.find((t) => t.id === id)?.name ?? PROJECTS.find((p) => p.id === id)?.name ?? lessonTitle(id)
  const earned = cats.filter((c) => c.pct === 100)

  return (
    <>
      <PageHeader title="Progress & Certificates" icon={Award} subtitle="Everything is stored in this browser only" />
      <Card className="mb-4">
        <h3 className="mb-2 font-bold">Completion by category (%)</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cats} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
              <XAxis dataKey="name" hide /><YAxis domain={[0, 100]} stroke="var(--muted)" fontSize={12} />
              <Tooltip contentStyle={{ background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 8 }} />
              <Bar dataKey="pct" fill="#7c5cff" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">Certificates</h3><DemoBadge /></div>
          <p className="mb-3 text-xs text-muted">Complete every lesson in a category to unlock a preview certificate. These are demo certificates, not verifiable credentials.</p>
          <ul className="space-y-3">
            {cats.map((c) => (
              <li key={c.name} className="space-y-1 text-sm">
                <div className="flex items-center justify-between gap-2"><span className="truncate">{c.name}</span>
                  {c.pct === 100 ? <Btn onClick={() => setCert(c.name)}>View</Btn> : <Badge>{c.done}/{c.total}</Badge>}</div>
                <ProgressBar value={c.pct} />
              </li>
            ))}
          </ul>
          {earned.length === 0 && <p className="mt-3 text-xs text-muted">No certificates unlocked yet.</p>}
        </Card>
        <Card>
          <h3 className="mb-3 font-bold">Bookmarks</h3>
          {bookmarks.length === 0 ? <Empty icon={Bookmark} title="No bookmarks yet" hint="Bookmark lessons, topics or projects to find them here." /> : (
            <ul className="space-y-2 text-sm">{bookmarks.map((b) => (
              <li key={b} className="flex items-center justify-between rounded-lg bg-panel2 px-3 py-2"><span>{bmName(b)}</span><Btn variant="ghost" onClick={() => toggleBookmark(b)}>Remove</Btn></li>
            ))}</ul>
          )}
        </Card>
      </div>
      <Modal open={!!cert} onClose={() => setCert(null)} title="Certificate preview">
        <div className="rounded-2xl border-4 border-double border-brand p-8 text-center">
          <p className="text-xs uppercase tracking-widest text-muted">DEVMASTER AI - DEMO CERTIFICATE</p>
          <p className="mt-4 text-sm">This is to certify that</p>
          <p className="grad-text my-2 text-3xl font-extrabold">{userName}</p>
          <p className="text-sm">has completed all available lessons in</p>
          <p className="mt-1 text-lg font-bold">{cert}</p>
          <p className="mt-4 text-xs text-muted">{new Date().toLocaleDateString()} - not a verifiable credential</p>
        </div>
        <div className="mt-3 flex justify-end"><Btn onClick={() => window.print()}>Print</Btn></div>
      </Modal>
    </>
  )
}
