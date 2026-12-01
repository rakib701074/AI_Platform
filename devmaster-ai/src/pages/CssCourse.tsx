import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, CircleDot, Palette } from 'lucide-react'
import { Badge, Card, PageHeader, ProgressBar } from '../components/common/ui'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useApp } from '../lib/AppState'
import { CSS_LESSONS } from '../features/css/content'
import { cssCodeKey, cssStarter } from '../features/css/code'
import { isComplete, moduleProgress, PASS_PCT, statusFor, type ProgressMap } from '../features/html/progress'

const tone = { Beginner: 'green', Intermediate: 'amber', Advanced: 'red' } as const

export default function CssCourse() {
  const { lang } = useApp()
  const [map] = useLocalStorage<ProgressMap>('css.progress', {})
  const mp = moduleProgress(CSS_LESSONS, map)
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader title="CSS Course" icon={Palette}
        subtitle={lang === 'hi' ? `${CSS_LESSONS.length} lessons: theory, interactive visuals, live editor, guided steps aur quiz` : `${CSS_LESSONS.length} lessons: theory, interactive visuals, live editor, guided steps and a quiz`} />
      <Card className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm"><span className="font-semibold">{mp.done}/{mp.total} {lang === 'hi' ? 'lessons complete' : 'lessons completed'}</span><span className="text-muted">{mp.pct}%</span></div>
        <ProgressBar value={mp.pct} />
        <p className="text-xs text-muted">{lang === 'hi' ? `Lesson tabhi complete hota hai jab practical task ke saare checks browser ke computed styles se pass hon aur quiz mein ${PASS_PCT}% aaye. Sirf kholne se kuch complete nahi hota.` : `A lesson is completed only when every check of its practical task passes (verified against browser-computed styles of your own code) and the quiz score is at least ${PASS_PCT}%. Opening a lesson completes nothing.`}</p>
      </Card>
      <ol className="grid gap-3 md:grid-cols-2">
        {CSS_LESSONS.map((l, i) => {
          const p = map[l.id]
          const st = statusFor(cssCodeKey(cssStarter(l)), p)
          return (
            <motion.li key={l.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.03 }}>
              <Link to={`/css/${l.id}`} className="block h-full">
                <Card className="h-full space-y-2 transition hover:border-brand">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3"><span className="grad-bg grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white">{i + 1}</span>
                      <div><h3 className="font-bold leading-tight">{l.title[lang]}</h3><div className="mt-1 flex flex-wrap gap-1"><Badge tone={tone[l.level]}>{l.level}</Badge><Badge>{l.minutes} min</Badge>{['boxmodel', 'positioning', 'process'].includes(l.visual.kind) && <Badge tone="purple">3D</Badge>}</div></div></div>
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
      <p className="text-xs text-muted">{lang === 'hi' ? 'Agla: JavaScript course abhi nahi bana hai (PLANNED).' : 'The JavaScript course is not built yet (PLANNED).'}</p>
    </div>
  )
}
