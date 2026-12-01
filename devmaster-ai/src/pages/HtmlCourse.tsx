import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, CircleDot, FileCode } from 'lucide-react'
import { Badge, Card, PageHeader, ProgressBar } from '../components/common/ui'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useApp } from '../lib/AppState'
import { HTML_LESSONS } from '../features/html/content'
import { isComplete, moduleProgress, PASS_PCT, statusOf, type ProgressMap } from '../features/html/progress'

const tone = { Beginner: 'green', Intermediate: 'amber', Advanced: 'red' } as const

export default function HtmlCourse() {
  const { lang } = useApp()
  const [map] = useLocalStorage<ProgressMap>('html.progress', {})
  const mp = moduleProgress(HTML_LESSONS, map)
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader title={lang === 'hi' ? 'HTML Course' : 'HTML Course'} icon={FileCode}
        subtitle={lang === 'hi' ? '8 lessons: Theory, DOM tree animation, live editor, step-by-step guide aur quiz' : '8 lessons: theory, DOM tree animation, live editor, guided steps and a quiz'} />
      <Card className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm"><span className="font-semibold">{mp.done}/{mp.total} {lang === 'hi' ? 'lessons complete' : 'lessons completed'}</span><span className="text-muted">{mp.pct}%</span></div>
        <ProgressBar value={mp.pct} />
        <p className="text-xs text-muted">{lang === 'hi' ? `Lesson tabhi complete hota hai jab practical task ke saare checks pass hon aur quiz mein ${PASS_PCT}% aaye. Sirf lesson kholne se kuch complete nahi hota.` : `A lesson is completed only when every check of its practical task passes and the quiz score is at least ${PASS_PCT}%. Opening a lesson completes nothing.`}</p>
      </Card>
      <ol className="grid gap-3 md:grid-cols-2">
        {HTML_LESSONS.map((l, i) => {
          const p = map[l.id]
          const st = statusOf(l, p)
          return (
            <motion.li key={l.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Link to={`/html/${l.id}`} className="block h-full">
                <Card className="h-full space-y-2 transition hover:border-brand">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3"><span className="grad-bg grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white">{i + 1}</span>
                      <div><h3 className="font-bold leading-tight">{l.title[lang]}</h3><div className="mt-1 flex flex-wrap gap-1"><Badge tone={tone[l.level]}>{l.level}</Badge><Badge>{l.minutes} min</Badge>{l.visual.scene && <Badge tone="purple">3D</Badge>}</div></div></div>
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
      </ol>
      <p className="text-xs text-muted">{lang === 'hi' ? 'Agla: CSS aur JavaScript courses abhi nahi bane hain (PLANNED).' : 'CSS and JavaScript courses are not built yet (PLANNED).'}</p>
    </div>
  )
}
