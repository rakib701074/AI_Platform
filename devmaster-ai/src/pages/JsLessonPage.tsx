import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, FileCode2 } from 'lucide-react'
import { Badge, Card, PageHeader, Spinner } from '../components/common/ui'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useApp } from '../lib/AppState'
import { ALL_TOPICS } from '../data/roadmap'
import { JS_LESSONS, jsLessonById } from '../features/js/content'
import JsPractical from '../features/js/JsPractical'
import JsShowMe from '../features/js/JsShowMe'
import { sourceKey } from '../features/js/sandboxDoc'
import type { JsSource } from '../features/js/types'
import HtmlQuiz from '../features/html/HtmlQuiz'
import HtmlTheory from '../features/html/HtmlTheory'
import { isComplete, PASS_PCT, quizPassed, type LessonProgress, type ProgressMap } from '../features/html/progress'

const JsVisualView = lazy(() => import('../features/js/visuals/labs'))

const TABS = [
  { id: 'theory', label: 'THEORY' }, { id: 'visual', label: '3D WORKING' }, { id: 'practical', label: 'PRACTICAL LIVE' },
  { id: 'showme', label: 'SHOW ME HOW' }, { id: 'quiz', label: 'QUIZ & PROGRESS' },
] as const
type Tab = (typeof TABS)[number]['id']

export default function JsLessonPage() {
  const { lessonId } = useParams()
  const lesson = jsLessonById(lessonId)
  if (!lesson) return <Card>Lesson not found. <Link to="/javascript" className="text-brand">Back to the JavaScript course</Link></Card>
  return <Lesson key={lesson.id} id={lesson.id} />
}

function Lesson({ id }: { id: string }) {
  const lesson = jsLessonById(id)!
  const { lang, completed, toggleLesson, log } = useApp()
  const [map, setMap] = useLocalStorage<ProgressMap>('js.progress', {})
  const progress = map[id]
  const [tab, setTab] = useState<Tab>('theory')
  const [seen, setSeen] = useState<Set<Tab>>(new Set(['theory']))
  const [tryCode, setTryCode] = useState<{ src: JsSource; nonce: number } | null>(null)

  const patch = useCallback((p: Partial<LessonProgress>) => setMap((m) => {
    const next = { ...m[id], ...p }
    if (isComplete(next) && !next.completedAt) next.completedAt = new Date().toISOString().slice(0, 10)
    return { ...m, [id]: next }
  }), [id, setMap])

  const done = isComplete(progress)
  // A roadmap topic completes automatically only when EVERY JavaScript lesson that names it is genuinely complete.
  const topic = lesson.roadmapTopic ? ALL_TOPICS.find((t) => t.name === lesson.roadmapTopic) : undefined
  const siblings = lesson.roadmapTopic ? JS_LESSONS.filter((l) => l.roadmapTopic === lesson.roadmapTopic) : []
  const allDone = siblings.length > 0 && siblings.every((l) => isComplete(l.id === id ? progress : map[l.id]))
  useEffect(() => {
    if (allDone && topic && !completed.includes(topic.id)) { toggleLesson(topic.id, topic.name); log(`Completed JavaScript lessons for: ${topic.name}`) }
  }, [allDone]) // eslint-disable-line react-hooks/exhaustive-deps

  const open = (t: Tab) => { setTab(t); setSeen((s) => new Set(s).add(t)) }
  const idx = JS_LESSONS.findIndex((l) => l.id === id)
  const prev = JS_LESSONS[idx - 1], next = JS_LESSONS[idx + 1]
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = e.key === 'ArrowRight' ? (i + 1) % TABS.length : e.key === 'ArrowLeft' ? (i + TABS.length - 1) % TABS.length : -1
    if (n >= 0) { e.preventDefault(); open(TABS[n].id); document.getElementById(`tab-${TABS[n].id}`)?.focus() }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <Link to="/javascript" className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg"><ArrowLeft size={14} /> JavaScript Course</Link>
      <PageHeader title={lesson.title[lang]} icon={FileCode2} subtitle={`${lesson.level} - ${lesson.minutes} min - Lesson ${idx + 1}/${JS_LESSONS.length}`} />

      <section aria-label="Completion requirements" className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-line bg-panel p-3 text-sm">
        <span className="text-xs font-bold uppercase text-muted">{lang === 'hi' ? 'Complete hone ke liye' : 'To complete this lesson'}</span>
        <span className="flex items-center gap-1.5">{progress?.practicePassed ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Circle size={16} className="text-muted" />}{lang === 'hi' ? 'Practical task ke saare checks pass (aapke code par)' : 'Pass every practical task check (on your own code)'}</span>
        <span className="flex items-center gap-1.5">{quizPassed(progress) ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Circle size={16} className="text-muted" />}{lang === 'hi' ? `Quiz mein ${PASS_PCT}%+` : `Score ${PASS_PCT}%+ on the quiz`}</span>
        {done ? <Badge tone="green">{lang === 'hi' ? 'Lesson complete' : 'Lesson completed'}</Badge> : <Badge tone="gray">{lang === 'hi' ? 'Abhi complete nahi' : 'Not completed yet'}</Badge>}
        {progress?.solutionViewed && <Badge tone="amber">{lang === 'hi' ? 'Solution dekha gaya' : 'Solution viewed'}</Badge>}
        {topic && <span className="text-xs text-muted">{siblings.length > 1 ? (lang === 'hi' ? `Roadmap topic "${topic.name}" tab complete hoga jab ye ${siblings.length} lessons complete honge.` : `Completes the roadmap topic "${topic.name}" once all ${siblings.length} lessons (${siblings.map((s) => s.title.en).join(' + ')}) are completed.`) : (lang === 'hi' ? `Roadmap topic "${topic.name}" automatically complete hoga.` : `Completes the roadmap topic "${topic.name}" automatically.`)}</span>}
      </section>

      <div role="tablist" aria-label="Lesson modes" className="flex flex-wrap gap-1 border-b border-line pb-2">
        {TABS.map((t, i) => (
          <button key={t.id} id={`tab-${t.id}`} role="tab" aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} tabIndex={tab === t.id ? 0 : -1}
            onClick={() => open(t.id)} onKeyDown={(e) => onKey(e, i)}
            className={`rounded-lg px-3 py-2 text-xs font-bold tracking-wide transition ${tab === t.id ? 'grad-bg text-white' : 'border border-line bg-panel2 text-muted hover:text-fg'}`}>{t.label}</button>
        ))}
      </div>

      <div role="tabpanel" id="panel-theory" aria-labelledby="tab-theory" hidden={tab !== 'theory'}><HtmlTheory lesson={lesson} all={JS_LESSONS} base="/javascript" /></div>
      {seen.has('visual') && <div role="tabpanel" id="panel-visual" aria-labelledby="tab-visual" hidden={tab !== 'visual'}><Suspense fallback={<Spinner label="Loading lab…" />}><JsVisualView visual={lesson.visual} /></Suspense></div>}
      {seen.has('practical') && <div role="tabpanel" id="panel-practical" aria-labelledby="tab-practical" hidden={tab !== 'practical'}>
        <JsPractical key={tryCode?.nonce ?? 0} lesson={lesson} progress={progress} onProgress={patch} initial={tryCode?.src} /></div>}
      {seen.has('showme') && <div role="tabpanel" id="panel-showme" aria-labelledby="tab-showme" hidden={tab !== 'showme'}>
        <JsShowMe lesson={lesson} onTry={(s) => {
          if (progress?.code && progress.code !== sourceKey(lesson.practice.starter) && !confirm(lang === 'hi' ? 'Ye aapka practical code badal dega. Aage badhein?' : 'This replaces the code in your practical editor. Continue?')) return
          setTryCode({ src: s, nonce: (tryCode?.nonce ?? 0) + 1 }); open('practical')
        }} /></div>}
      {seen.has('quiz') && <div role="tabpanel" id="panel-quiz" aria-labelledby="tab-quiz" hidden={tab !== 'quiz'}><HtmlQuiz lesson={lesson} progress={progress} onProgress={patch} /></div>}

      <div className="flex justify-between border-t border-line pt-3 text-sm">
        {prev ? <Link to={`/javascript/${prev.id}`} className="inline-flex items-center gap-1 text-brand"><ArrowLeft size={14} />{prev.title[lang]}</Link> : <span />}
        {next ? <Link to={`/javascript/${next.id}`} className="inline-flex items-center gap-1 text-brand">{next.title[lang]}<ArrowRight size={14} /></Link> : <span className="text-muted">{lang === 'hi' ? 'Ye aakhri JavaScript lesson hai.' : 'This is the last JavaScript lesson.'}</span>}
      </div>
    </div>
  )
}
