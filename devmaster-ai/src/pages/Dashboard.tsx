import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Box, Cloud, GraduationCap, Terminal, ChevronRight } from 'lucide-react'
import { ROADMAP } from '../data/roadmap'
import { levelOf, levelStats, LEVELS, recommendNext } from '../features/roadmap/paths'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Bot, BookOpen, CheckCircle2, Clock, Hammer, Layers, Play, Rocket, Target } from 'lucide-react'
import { ALL_LESSONS } from '../data/lessons'
import { findLesson } from '../features/learning/courses'
import { useResumeTarget } from '../features/learning/useResume'
import RadarCard from '../components/dashboard/RadarCard'
import { Badge, Card, Empty, ProgressBar } from '../components/common/ui'
import { EMPTY_PROGRESS, readiness } from '../features/mastery/readiness'
import { TOPICS } from '../features/mastery/topics'
import { useProjects } from '../features/builder/ProjectsContext'
import { readLS } from '../hooks/useLocalStorage'
import { useApp } from '../lib/AppState'
import type { TopicProgress } from '../features/mastery/types'

// Targets for the platform. Shown separately and labelled PLANNED because they are not completed content.
const PLANNED = [
  { icon: Layers, label: 'Learning modules', value: '40+' },
  { icon: Rocket, label: 'Real-world projects', value: '15+' },
  { icon: Bot, label: 'AI specialist agents (demo replies today)', value: '22' },
  { icon: BookOpen, label: 'Practice exercises', value: '1000+' },
]

// The learning loop. Each tile links to a page that already exists.
const LOOP = [
  { to: '/learn', icon: BookOpen, en: ['Learn', 'Theory in simple words'], hi: ['Learn', 'Simple bhasha mein theory'] },
  { to: '/visual-lab', icon: Box, en: ['Visualize', 'See how it works in 3D'], hi: ['Visualize', '3D mein dekho kaise chalta hai'] },
  { to: '/coding-lab', icon: Terminal, en: ['Practice', 'Run code in a safe sandbox'], hi: ['Practice', 'Safe sandbox mein code chalao'] },
  { to: '/build', icon: Hammer, en: ['Build', 'Idea to project plan'], hi: ['Build', 'Idea se project plan tak'] },
  { to: '/cloud', icon: Cloud, en: ['Deploy', 'Hosting and cloud workflows'], hi: ['Deploy', 'Hosting aur cloud workflows'] },
  { to: '/interview-mastery', icon: GraduationCap, en: ['Interview', 'Answer, demo, mock test'], hi: ['Interview', 'Answer, demo, mock test'] },
] as const
const levelTone = { Beginner: 'bg-emerald-500', Intermediate: 'bg-amber-500', Advanced: 'bg-rose-500', Professional: 'bg-brand' } as const

export default function Dashboard() {
  const { userName, completed, completedDates, activity, weakTopics, dailyGoal, setDailyGoal, lang } = useApp()
  const lv = useMemo(() => levelStats(ROADMAP, completed), [completed])
  const nextTopic = useMemo(() => recommendNext(ROADMAP, completed), [completed])
  const resume = useResumeTarget()
  const { projects } = useProjects()
  const total = ALL_LESSONS.length
  const done = ALL_LESSONS.filter((l) => completed.includes(l.id)).length
  const pct = Math.round((done / total) * 100)
  const todayKey = new Date().toISOString().slice(0, 10)
  const todayCount = Object.values(completedDates).filter((d) => d === todayKey).length
  const weak = Object.entries(weakTopics).filter(([, s]) => s < 6)
  const scores = Object.values(weakTopics)
  const readinessPct = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) : 0

  const lesson = findLesson(resume.target.id)
  const courseDone = lesson ? lesson.flat.filter((l) => completed.includes(l.id)).length : 0
  const courseTotal = lesson?.flat.length ?? 1

  const interviewReady = useMemo(() => {
    const all = readLS<Record<string, TopicProgress>>('mastery', {})
    const cmd = readLS<Record<string, boolean>>('cmdDone', {})
    const prac = readLS<Record<string, boolean>>('practiceDone', {})
    return TOPICS.filter((t) => readiness(t, { ...EMPTY_PROGRESS, ...(all[t.id] ?? {}) }, cmd, prac).ready).length
  }, [])

  const week = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000)
      return { key: d.toISOString().slice(0, 10), day: d.toLocaleDateString('en', { weekday: 'short' }) }
    })
    return days.map((d) => ({ day: d.day, lessons: Object.values(completedDates).filter((x) => x === d.key).length }))
  }, [completedDates])

  const YOUR_STATS = [
    { label: 'Lessons completed', value: `${done}/${total}`, sub: `${pct}% of available lessons` },
    { label: 'Interview Ready topics', value: `${interviewReady}/${TOPICS.length}`, sub: 'full-content topics' },
    { label: 'Projects started', value: String(projects.length), sub: 'in Project Builder' },
    { label: 'Today', value: `${todayCount}/${dailyGoal}`, sub: todayCount >= dailyGoal ? 'goal reached' : 'lessons toward goal' },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="grad-bg glow overflow-hidden rounded-3xl p-6 text-white md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0 max-w-xl space-y-3">
            <p className="text-sm font-medium text-white/80">{lang === 'hi' ? 'Namaste' : 'Welcome'}, {userName}</p>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">{resume.label === 'Start Learning'
              ? (lang === 'hi' ? 'Seekho software asal mein kaise kaam karta hai' : 'Start learning how software really works')
              : resume.label === 'Resume Learning' ? (lang === 'hi' ? 'Wahin se shuru karo jahan chhoda tha' : 'Continue where you left off')
              : (lang === 'hi' ? 'Jo seekha usse revise karo' : 'Review what you have learned')}</h1>
            <div className="rounded-2xl bg-white/15 p-3 text-sm backdrop-blur">
              <p className="text-xs uppercase tracking-wider text-white/70">{lesson?.course.title ?? 'Course'}</p>
              <p className="font-semibold">{resume.target.title}</p>
              <div className="mt-2 flex items-center gap-2"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white" style={{ width: `${(courseDone / courseTotal) * 100}%` }} /></div><span className="text-xs">{courseDone}/{courseTotal} lessons</span></div>
            </div>
          </div>
          <div className="flex flex-col items-start gap-2">
            <Link to={`/learn/${resume.target.id}`} className="inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 text-lg font-bold text-brand shadow-xl transition hover:scale-[1.02]"><Play size={20} />{resume.label}</Link>
            <div className="flex gap-4 text-sm text-white/85"><Link to="/roadmap" className="hover:underline">Roadmap</Link><Link to="/interview-mastery" className="hover:underline">Interview Mastery</Link><Link to="/visual-lab" className="hover:underline">3D Lab</Link></div>
          </div>
        </div>
      </section>

      <section aria-label="Learning loop" className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {LOOP.map((t, i) => (
          <motion.div key={t.to} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -3 }}>
            <Link to={t.to} className="block h-full rounded-2xl border border-line bg-panel p-3 transition hover:border-brand">
              <span className="grad-bg mb-2 grid h-9 w-9 place-items-center rounded-xl text-white"><t.icon size={18} /></span>
              <span className="block font-bold">{t[lang][0]}</span><span className="block text-xs text-muted">{t[lang][1]}</span>
            </Link>
          </motion.div>
        ))}
      </section>

      <section aria-label="Your learning path" className="rounded-2xl border border-line bg-panel p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold">{lang === 'hi' ? 'Aapka learning path' : 'Your learning path'}: Beginner <ChevronRight size={14} className="inline" /> Intermediate <ChevronRight size={14} className="inline" /> Advanced <ChevronRight size={14} className="inline" /> Professional</h3>
          <Link to="/roadmap" className="text-sm text-brand">{lang === 'hi' ? 'Poora roadmap' : 'Open roadmap'} →</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS.map((l) => (
            <div key={l} className="rounded-xl bg-bg p-3">
              <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 font-semibold"><span className={`h-2 w-2 rounded-full ${levelTone[l]}`} />{l}</span><span className="text-xs text-muted">{lv[l].completed}/{lv[l].available} lessons</span></div>
              <ProgressBar className="mt-2" value={lv[l].available ? (lv[l].completed / lv[l].available) * 100 : 0} />
              <p className="mt-1 text-[11px] text-muted">{lv[l].total} topics, {lv[l].total - lv[l].available} still planned</p>
            </div>
          ))}
        </div>
        {nextTopic && <p className="mt-3 text-sm text-muted">{lang === 'hi' ? 'Agla recommended topic' : 'Recommended next'}: <Link to="/roadmap" className="font-medium text-brand">{nextTopic.name}</Link> ({levelOf(nextTopic, ROADMAP.find((c) => c.title === nextTopic.category)!.id)})</p>}
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Your progress">
        {YOUR_STATS.map((s) => (
          <Card key={s.label} className="p-4"><div className="text-2xl font-extrabold tracking-tight">{s.value}</div><div className="text-sm font-medium">{s.label}</div><div className="text-xs text-muted">{s.sub}</div></Card>
        ))}
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2" aria-label="Featured tools">
        <RadarCard />
        <Card className="min-w-0 space-y-3">
          <h3 className="flex items-center gap-2 font-bold"><Hammer size={18} />Build Any Software Project</h3>
          <p className="text-sm text-muted">Apna idea likho (Hinglish ya English). Guided flow: client discovery, requirements (SRS), architecture, database, API, UI preview, tasks and the 17-stage lifecycle.</p>
          {projects.length > 0 && <p className="text-xs text-muted">Latest: <Link to={`/build/${projects[0].id}`} className="text-brand">{projects[0].name}</Link></p>}
          <Link to="/build" className="grad-bg inline-flex rounded-lg px-4 py-2 text-sm font-medium text-white">{projects.length ? 'Open Project Builder' : 'Start a project'}</Link>
        </Card>
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">Lessons completed this week</h3><Badge tone="purple">{done}/{total} total</Badge></div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={week}>
                <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7c5cff" stopOpacity={0.6} /><stop offset="100%" stopColor="#7c5cff" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--muted)" fontSize={12} />
                <YAxis allowDecimals={false} stroke="var(--muted)" fontSize={12} width={28} />
                <Tooltip contentStyle={{ background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 8 }} />
                <Area type="monotone" dataKey="lessons" stroke="#7c5cff" strokeWidth={2} fill="url(#g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="min-w-0 space-y-4">
          <h3 className="font-bold">Goals</h3>
          <div>
            <div className="mb-1 flex items-center justify-between text-sm"><span className="flex items-center gap-1"><Target size={14} />Daily goal</span>
              <span className="flex items-center gap-1 text-muted">
                <button aria-label="Decrease goal" className="rounded bg-panel2 px-1.5" onClick={() => setDailyGoal(Math.max(1, dailyGoal - 1))}>-</button>{todayCount}/{dailyGoal}
                <button aria-label="Increase goal" className="rounded bg-panel2 px-1.5" onClick={() => setDailyGoal(Math.min(10, dailyGoal + 1))}>+</button></span></div>
            <ProgressBar value={(todayCount / dailyGoal) * 100} />
            {todayCount >= dailyGoal && <p className="mt-1 flex items-center gap-1 text-xs text-emerald-500"><CheckCircle2 size={12} />Goal achieved today!</p>}
          </div>
          <div><div className="mb-1 flex justify-between text-sm"><span>Interview readiness</span><span className="text-muted">{readinessPct}%</span></div><ProgressBar value={readinessPct} />
            {!scores.length && <p className="mt-1 text-xs text-muted">Answer a mock interview question to start.</p>}</div>
        </Card>
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        <Card className="min-w-0">
          <h3 className="mb-3 font-bold">Recent activity</h3>
          {activity.length === 0 ? <Empty icon={Clock} title="No activity yet" hint="Open a lesson or try a lab." /> : (
            <ul className="space-y-2 text-sm">{activity.slice(0, 5).map((a) => (
              <li key={a.id} className="flex justify-between gap-2"><span className="truncate">{a.text}</span><span className="shrink-0 text-xs text-muted">{new Date(a.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></li>
            ))}</ul>
          )}
        </Card>
        <Card className="min-w-0">
          <h3 className="mb-3 font-bold">Topics to revise</h3>
          {weak.length === 0 ? <Empty icon={Target} title="Nothing to revise" hint="Scores below 6/10 in interview practice show up here." /> : (
            <ul className="space-y-2 text-sm">{weak.map(([t, s]) => <li key={t} className="flex justify-between rounded-lg bg-rose-500/10 px-3 py-2"><span>{t}</span><Badge tone="red">{s}/10</Badge></li>)}</ul>
          )}
          <Link to="/interview-mastery/mock" className="mt-3 block text-sm text-brand">Start a mock interview →</Link>
        </Card>
      </section>

      <section aria-label="Planned platform targets" className="rounded-2xl border border-dashed border-line p-4">
        <div className="mb-2 flex items-center gap-2"><h3 className="text-sm font-bold">Platform targets</h3><Badge tone="gray">PLANNED, not completed content</Badge></div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {PLANNED.map((s) => (
            <div key={s.label} className="flex items-center gap-2 text-muted"><s.icon size={16} /><div><div className="text-lg font-bold leading-none text-fg/70">{s.value}</div><div className="text-[11px]">{s.label}</div></div></div>
          ))}
        </div>
      </section>
    </div>
  )
}
