import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Atom, Bot, Box, CheckCircle2, ChevronRight, Cloud, Code2, Container, Cpu, Database, GitBranch, Globe, Layers, Lock, Map as MapIcon,
  Network, Palette, Plug, Search, Server, ShieldCheck, Smartphone, Terminal, FlaskConical, type LucideIcon,
} from 'lucide-react'
import { ROADMAP } from '../data/roadmap'
import type { RoadmapCategory, Topic } from '../types'
import { Badge, Card, Empty, PageHeader, ProgressBar } from '../components/common/ui'
import { TopicModal } from '../features/learning/TopicDrawer'
import { useApp } from '../lib/AppState'
import { filterRoadmap, lanes, levelOf, levelStats, LEVELS, NO_FILTERS, recommendNext, statsFor, techProgress, type Filters } from '../features/roadmap/paths'
import { META } from '../features/roadmap/meta'
import { directNext } from '../features/roadmap/graph'
import RelationMap from '../features/roadmap/RelationMap'

const ICONS: [RegExp, LucideIcon][] = [
  [/fundamental/i, Globe], [/html|css|ui\/ux/i, Palette], [/javascript|typescript|node|java\b|c#/i, Code2], [/react|next|vue|angular|flutter|electron/i, Atom],
  [/php|laravel|python/i, Server], [/sql|database/i, Database], [/api|auth/i, Plug], [/architecture|system/i, Network], [/security/i, ShieldCheck],
  [/\bai\b|llm/i, Bot], [/git/i, GitBranch], [/linux/i, Terminal], [/docker/i, Container], [/aws|azure|cloud|deploy/i, Cloud],
  [/devops|maintenance/i, Cpu], [/test/i, FlaskConical], [/seo/i, Search], [/mobile|native/i, Smartphone],
]
const iconFor =(title: string): LucideIcon => ICONS.find(([re]) => re.test(title))?.[1] ?? Layers

const levelTone = { Beginner: 'green', Intermediate: 'amber', Advanced: 'red', Professional: 'purple' } as const
const levelBar = { Beginner: 'bg-emerald-500', Intermediate: 'bg-amber-500', Advanced: 'bg-rose-500', Professional: 'bg-brand' } as const
const T = {
  en: { sub: (c: number, t: number, a: number) => `${c} technologies - ${t} topics - ${a} with a sample lesson, ${t - a} planned`, path: 'Learning path', pick: 'Choose a technology card to see its path from Beginner to Advanced.', none: 'No topics at this level yet', note: 'Topic summaries are written in Hinglish; English summaries are not available yet.' },
  hi: { sub: (c: number, t: number, a: number) => `${c} technologies - ${t} topics - ${a} mein sample lesson hai, ${t - a} planned`, path: 'Learning path', pick: 'Kisi technology card par click karo, uska Beginner se Advanced path dikhega.', none: 'Is level ke topics abhi nahi hain', note: '' },
}

function TopicNode({ t, done: marked, onOpen, lang }: { t: Topic; done: boolean; onOpen: () => void; lang: 'en' | 'hi' }) {
  const done = marked && t.status === 'available' // a planned topic can never show as completed
  return (
    <button onClick={onOpen} className={`w-full rounded-xl border p-3 text-left transition hover:-translate-y-0.5 hover:border-brand ${done ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-line bg-bg'}`}>
      <span className="flex items-start justify-between gap-2">
        <span className="font-semibold">{t.name}</span>
        {done ? <CheckCircle2 size={16} className="shrink-0 text-emerald-500" aria-label="Completed" /> : t.status === 'planned' ? <Lock size={14} className="mt-0.5 shrink-0 text-muted" aria-label="Planned" /> : <ChevronRight size={16} className="shrink-0 text-brand" />}
      </span>
      <span className="mt-1 block"><Badge tone={t.status === 'available' ? 'green' : 'gray'}>{done ? 'Completed' : t.status === 'available' ? 'Sample lesson' : 'Planned'}</Badge></span>
      <span className="mt-1 block line-clamp-2 text-xs text-muted">{lang === 'hi' ? t.hinglish : t.exercise}</span>
    </button>
  )
}

export default function Roadmap() {
  const { completed, lang } = useApp()
  const tr = T[lang]
  const [f, setF] = useState<Filters>(NO_FILTERS)
  const [sel, setSel] = useState<string | null>(null)
  const [topic, setTopic] = useState<Topic | null>(null)

  const total = ROADMAP.reduce((s, c) => s + c.topics.length, 0)
  const avail = ROADMAP.reduce((s, c) => s + statsFor(c.topics, completed).available, 0)
  const lv = useMemo(() => levelStats(ROADMAP, completed), [completed])
  const next = useMemo(() => recommendNext(ROADMAP, completed), [completed])
  const cats = useMemo(() => filterRoadmap(ROADMAP, f), [f])
  const [view, setView] = useState<'cards' | 'map'>('cards')
  // In map view every technology can be selected, so the path panel looks in the unfiltered list.
  const selected: RoadmapCategory | undefined = (view === 'map' ? ROADMAP : cats).find((c) => c.id === sel) ?? undefined
  const chip = (id: string) => {
    const c = ROADMAP.find((x) => x.id === id)!
    const p = techProgress(c, completed)
    return (
      <button key={id} onClick={() => setSel(id)} className="rounded-lg border border-line bg-bg px-2.5 py-1 text-xs hover:border-brand">
        {c.title} <span className="text-muted">- {p.state === 'planned' ? 'lessons planned' : `${p.completed}/${p.available} done`}</span>
      </button>
    )
  }
  const set = (p: Partial<Filters>) => setF((x) => ({ ...x, ...p }))

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader title="Learning Roadmap" icon={MapIcon} subtitle={tr.sub(ROADMAP.length, total, avail)} />

      {/* Beginner -> Intermediate -> Advanced -> Professional progression, computed from real topics and completion */}
      <section aria-label="Level progression" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-stretch">
        {LEVELS.map((l, i) => (
          <div key={l} className="contents">
            <motion.button initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              onClick={() => set({ level: f.level === l ? 'All' : l })} aria-pressed={f.level === l}
              className={`rounded-2xl border p-4 text-left transition hover:border-brand ${f.level === l ? 'border-brand bg-brand/10' : 'border-line bg-panel'}`}>
              <span className="flex items-center justify-between"><span className="font-bold">{i + 1}. {l}</span><Badge tone={levelTone[l]}>{lv[l].total} topics</Badge></span>
              <span className="mt-2 block text-xs text-muted">{lv[l].completed}/{lv[l].available} sample lessons completed - {lv[l].total - lv[l].available} planned</span>
              <ProgressBar className="mt-2" value={lv[l].available ? (lv[l].completed / lv[l].available) * 100 : 0} />
            </motion.button>
            {i < 3 && <ChevronRight className="hidden self-center text-muted lg:block" aria-hidden />}
          </div>
        ))}
      </section>

      {next && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0"><div className="text-xs font-bold uppercase text-muted">Recommended next</div><div className="font-semibold">{next.name} <span className="text-xs font-normal text-muted">- {next.category}, {levelOf(next, ROADMAP.find((c) => c.title === next.category)!.id)}</span></div></div>
          <button onClick={() => setTopic(next)} className="grad-bg rounded-lg px-4 py-2 text-sm font-medium text-white">Open topic</button>
        </Card>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-52 flex-1"><span className="sr-only">Search technologies</span>
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder="Search technologies and topics…" className="w-full rounded-xl border border-line bg-panel py-2 pl-9 pr-3 text-sm outline-none focus:border-brand" /></label>
        <div className="flex gap-1" role="group" aria-label="Availability">
          {(['All', 'available', 'planned'] as const).map((s) => (
            <button key={s} onClick={() => set({ status: s })} aria-pressed={f.status === s} className={`rounded-lg px-3 py-1.5 text-xs font-medium ${f.status === s ? 'grad-bg text-white' : 'border border-line bg-panel2'}`}>{s === 'All' ? 'All' : s === 'available' ? 'Available' : 'Planned'}</button>
          ))}
        </div>
        {(f.q || f.level !== 'All' || f.status !== 'All') && <button onClick={() => setF(NO_FILTERS)} className="text-xs text-brand">Clear filters</button>}
        <div className="flex gap-1" role="group" aria-label="View">
          {(['cards', 'map'] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`rounded-lg px-3 py-1.5 text-xs font-medium ${view === v ? 'grad-bg text-white' : 'border border-line bg-panel2'}`}>{v === 'cards' ? 'Cards' : 'Relationship map'}</button>
          ))}
        </div>
      </div>
      {tr.note && <p className="text-xs text-muted">{tr.note}</p>}

      {view === 'map' ? <RelationMap selected={sel} onSelect={(id) => setSel(sel === id ? null : id)} completed={completed} />
      : cats.length === 0 ? <Empty icon={Box} title="No technologies match" hint="Clear a filter or search for something else." /> : (
        <section aria-label="Technologies" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cats.map((c, i) => {
            const Icon = iconFor(c.title)
            const st = statsFor(c.topics, completed)
            const full = ROADMAP.find((x) => x.id === c.id)!
            const on = sel === c.id
            return (
              <motion.button key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.02 }} whileHover={{ y: -2 }}
                onClick={() => setSel(on ? null : c.id)} aria-pressed={on}
                className={`rounded-2xl border p-4 text-left transition ${on ? 'border-brand bg-brand/10 glow' : 'border-line bg-panel hover:border-brand'}`}>
                <span className="flex items-center gap-3"><span className="grad-bg grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white"><Icon size={20} /></span>
                  <span className="min-w-0"><span className="block truncate font-bold">{c.title}</span><span className="text-xs text-muted">{c.topics.length} topic{c.topics.length === 1 ? '' : 's'}</span></span></span>
                <span className="mt-3 flex h-1.5 gap-0.5 overflow-hidden rounded-full" aria-hidden>
                  {LEVELS.map((l) => { const n = full.topics.filter((t) => levelOf(t, c.id) === l).length; return n ? <span key={l} className={`${levelBar[l]} opacity-80`} style={{ flexGrow: n }} /> : null })}
                </span>
                <span className="mt-2 flex items-center justify-between text-xs text-muted">
                  <span>{st.available ? `${st.completed}/${st.available} lessons done` : 'Lessons planned'}</span>
                  {st.available > 0 && <Badge tone="green">Available</Badge>}
                </span>
              </motion.button>
            )
          })}
        </section>
      )}

      <section aria-label={tr.path} aria-live="polite">
        {!selected ? <p className="rounded-2xl border border-dashed border-line p-4 text-center text-sm text-muted">{tr.pick}</p> : (
          <motion.div key={selected.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-line bg-panel p-4">
            <h3 className="mb-3 flex items-center gap-2 font-bold">{tr.path}: {selected.title}</h3>
            <div className="mb-4 grid gap-4 md:grid-cols-2">
              <div><div className="mb-1 text-xs font-bold uppercase text-muted">Learning objectives</div>
                <ul className="list-disc space-y-1 pl-5 text-sm">{META[selected.id].objectives.map((o) => <li key={o}>{o}</li>)}</ul></div>
              <div className="space-y-3">
                <div><div className="mb-1 text-xs font-bold uppercase text-muted">Learn first (prerequisites)</div>
                  <div className="flex flex-wrap gap-1.5">{META[selected.id].prereqs.length ? META[selected.id].prereqs.map(chip) : <span className="text-sm text-muted">None, you can start here.</span>}</div></div>
                <div><div className="mb-1 text-xs font-bold uppercase text-muted">Leads to</div>
                  <div className="flex flex-wrap gap-1.5">{directNext(selected.id).length ? directNext(selected.id).map(chip) : <span className="text-sm text-muted">No technology in this roadmap builds directly on it.</span>}</div></div>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {lanes(selected).map(({ level, topics }, i) => (
                <div key={level} className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted"><span className={`h-2 w-2 rounded-full ${levelBar[level]}`} />{i + 1}. {level}{i < 3 && <ChevronRight size={12} className="hidden xl:inline" />}</div>
                  {topics.length === 0 ? <p className="rounded-xl border border-dashed border-line p-3 text-xs text-muted">{tr.none}</p>
                    : topics.map((t) => <TopicNode key={t.id} t={t} lang={lang} done={completed.includes(t.id)} onOpen={() => setTopic(t)} />)}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </section>
      <TopicModal topic={topic} onClose={() => setTopic(null)} />
    </div>
  )
}

