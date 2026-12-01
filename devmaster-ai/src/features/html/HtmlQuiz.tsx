import { useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { Badge, Btn, Card } from '../../components/common/ui'
import { useApp } from '../../lib/AppState'
import { PASS_PCT, quizPct, type LessonProgress } from './progress'
import type { QuizQ } from './types'

export default function HtmlQuiz({ lesson, progress, onProgress }: { lesson: { quiz: QuizQ[] }; progress: LessonProgress | undefined; onProgress: (p: Partial<LessonProgress>) => void }) {
  const { lang } = useApp()
  const [answers, setAnswers] = useState<(number | null)[]>(() => lesson.quiz.map(() => null))
  const [submitted, setSubmitted] = useState(false)
  const pct = quizPct(answers, lesson.quiz)
  const ready = answers.every((a) => a !== null)

  const submit = () => {
    setSubmitted(true)
    onProgress({ quizBest: Math.max(progress?.quizBest ?? 0, pct), quizAttempts: (progress?.quizAttempts ?? 0) + 1 })
  }
  const retry = () => { setAnswers(lesson.quiz.map(() => null)); setSubmitted(false) }

  return (
    <Card className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold">{lang === 'hi' ? 'Quiz' : 'Quiz'} <span className="text-sm font-normal text-muted">({lesson.quiz.length} {lang === 'hi' ? 'sawaal' : 'questions'}, {lang === 'hi' ? 'pass' : 'pass mark'} {PASS_PCT}%)</span></h3>
        <Badge tone={(progress?.quizBest ?? 0) >= PASS_PCT ? 'green' : 'gray'}>{lang === 'hi' ? 'Best score' : 'Best score'}: {progress?.quizBest ?? '-'}{progress?.quizBest !== undefined ? '%' : ''}</Badge>
      </div>
      {lesson.quiz.map((q, qi) => (
        <fieldset key={qi} className="space-y-2" disabled={submitted}>
          <legend className="mb-1 font-semibold">{qi + 1}. {q.q[lang]}</legend>
          {q.options.map((o, oi) => {
            const picked = answers[qi] === oi
            const right = submitted && oi === q.answer
            const wrong = submitted && picked && oi !== q.answer
            return (
              <label key={oi} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm ${right ? 'border-emerald-500/60 bg-emerald-500/10' : wrong ? 'border-rose-500/60 bg-rose-500/10' : picked ? 'border-brand bg-brand/10' : 'border-line bg-bg'}`}>
                <input type="radio" name={`q${qi}`} checked={picked} onChange={() => setAnswers((a) => a.map((x, i) => (i === qi ? oi : x)))} className="mt-1 accent-brand" />
                <span className="flex-1">{o[lang]}</span>
                {right && <CheckCircle2 size={16} className="text-emerald-500" aria-label="correct" />}
                {wrong && <XCircle size={16} className="text-rose-500" aria-label="wrong" />}
              </label>
            )
          })}
          {submitted && <p className="rounded-lg bg-panel2 p-2 text-xs"><b>{lang === 'hi' ? 'Kyon' : 'Why'}:</b> {q.why[lang]}</p>}
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-3" aria-live="polite">
        {!submitted ? <Btn onClick={submit} disabled={!ready}>{lang === 'hi' ? 'Answers check karo' : 'Check answers'}</Btn> : <Btn variant="ghost" onClick={retry}>{lang === 'hi' ? 'Dobara koshish karo' : 'Try again'}</Btn>}
        {!ready && !submitted && <span className="text-xs text-muted">{lang === 'hi' ? 'Pehle sabhi sawaalon ke jawab chuno.' : 'Answer every question first.'}</span>}
        {submitted && <span className={`text-sm font-semibold ${pct >= PASS_PCT ? 'text-emerald-500' : 'text-amber-500'}`}>{pct}% - {pct >= PASS_PCT ? (lang === 'hi' ? 'Pass' : 'Passed') : (lang === 'hi' ? `Pass karne ke liye ${PASS_PCT}% chahiye` : `You need ${PASS_PCT}% to pass`)}</span>}
      </div>
    </Card>
  )
}
