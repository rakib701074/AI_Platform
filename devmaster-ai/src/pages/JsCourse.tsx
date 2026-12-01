import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, CircleDot, FileCode2 } from 'lucide-react'
import { Badge, Card, PageHeader, ProgressBar } from '../components/common/ui'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useApp } from '../lib/AppState'
import { JS_LESSONS } from '../features/js/content'
import { sourceKey } from '../features/js/sandboxDoc'
import { isComplete, moduleProgress, PASS_PCT, statusFor, type ProgressMap } from '../features/html/progress'

const tone = { Beginner: 'green', Intermediate: 'amber', Advanced: 'red' } as const
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const

export default function JsCourse() {
  const { lang } = useApp()
  const [map] = useLocalStorage<ProgressMap>('js.progress', {})
  const mp = moduleProgress(JS_LESSONS, map)
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader title="JavaScript Course" icon={FileCode2}
        subtitle={lang === 'hi' ? `${JS_LESSONS.length} lessons: theory, interactive visuals, sandboxed live editor, guided steps aur quiz` : `${JS_LESSONS.length} lessons: theory, interactive visuals, a sandboxed live editor, guided steps and a quiz`} />
      <Card className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm"><span className="font-semibold">{mp.done}/{mp.total} {lang === 'hi' ? 'lessons complete' : 'lessons completed'}</span><span className="text-muted">{mp.pct}%</span></div>
        <ProgressBar value={mp.pct} />
        <p className="text-xs text-muted">{lang === 'hi' ? `Lesson tabhi complete hota hai jab practical task ke saare checks aapke apne code par pass hon aur quiz mein ${PASS_PCT}% aaye. Sirf kholne se ya button dabane se kuch complete nahi hota.` : `A lesson is completed only when every check of its practical task passes on your own code (run in the sandbox) and the quiz score is at least ${PASS_PCT}%. Opening a lesson, or pressing a button, completes nothing.`}</p>
        <p className="text-xs text-muted">{lang === 'hi' ? 'Aapka code ek alag sandbox frame mein chalta hai: network nahi, app ka data nahi, 4 second ki limit.' : 'Your code runs in a separate sandboxed frame: no network, no access to app data, 4 second limit.'}</p>
      </Card>
      {LEVELS.map((lv) => {
        const list = JS_LESSONS.filter((l) => l.level === lv)
        if (!list.length) return null
        return (
          <section key={lv} className="space-y-2"><h2 className="text-sm font-bold uppercase tracking-wider text-muted">{lv} ({list.length})</h2>
            <ol className="grid gap-3 md:grid-cols-2">
              {list.map((l) => {
                const i = JS_LESSONS.indexOf(l)
                const p = map[l.id]
                const st = statusFor(sourceKey(l.practice.starter), p)
                return (
                  <motion.li key={l.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.02 }}>
                    <Link to={`/javascript/${l.id}`} className="block h-full">
                      <Card className="h-full space-y-2 transition hover:border-brand">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-3"><span className="grad-bg grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white">{i + 1}</span>
                            <div><h3 className="font-bold leading-tight">{l.title[lang]}</h3><div className="mt-1 flex flex-wrap gap-1"><Badge tone={tone[l.level]}>{l.level}</Badge><Badge>{l.minutes} min</Badge>{['stack', 'process'].includes(l.visual.kind) && <Badge tone="purple">3D</Badge>}</div></div></div>
                          {isComplete(p) ? <CheckCircle2 size={20} className="shrink-0 text-emerald-500" aria-label="Completed" /> : st === 'in-progress' ? <CircleDot size={20} className="shrink-0 text-amber-500" aria-label="In progress" /> : null}
                        </div>
                        <p className="text-sm text-muted">{l.summary[lang]}</p>
                        <p className="text-xs text-muted">{st === 'completed' ? (lang === 'hi' ? 'Complete' : 'Completed') : st === 'in-progress' ? (lang === 'hi' ? 'Chal raha hai' : 'In progress') : (lang === 'hi' ? 'Shuru nahi hua' : 'Not started')}
                          {p?.practicePassed ? ' - task passed' : ''}{p?.quizBest !== undefined ? ` - quiz ${p.quizBest}%` : ''}{p?.solutionViewed ? ' - solution viewed' : ''}</p>
                      </Card>
                    </Link>
                  </motion.li>
                )
              })}
            </ol></section>
        )
      })}
    </div>
  )
}
