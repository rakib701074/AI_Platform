import { Link } from 'react-router-dom'
import { AlertTriangle, Lightbulb, ShieldCheck } from 'lucide-react'
import { Badge, Card, CodeBlock } from '../../components/common/ui'
import { useApp } from '../../lib/AppState'
import type { Bi, HtmlLevel, Mistake, Term, TheorySection } from './types'

// Used by the HTML and CSS courses: anything shaped like a lesson with theory.
export interface TheoryLesson {
  level: HtmlLevel; minutes: number; summary: Bi; objectives: Bi[]; prerequisites: string[]
  theory: { sections: TheorySection[]; terms: Term[]; mistakes: Mistake[]; practices: Bi[]; notes: { label: string; text: Bi }[] }
}

export default function HtmlTheory({ lesson, all, base = '/html' }: { lesson: TheoryLesson; all: { id: string; title: Bi }[]; base?: string }) {
  const { lang } = useApp()
  const t = lesson.theory
  return (
    <div className="space-y-4">
      <Card className="space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2"><Badge tone="purple">{lesson.level}</Badge><Badge>{lesson.minutes} min</Badge></div>
        <p className="text-sm">{lesson.summary[lang]}</p>
        <div><h3 className="mb-1 text-xs font-bold uppercase text-muted">{lang === 'hi' ? 'Is lesson ke baad aap kar paoge' : 'After this lesson you can'}</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">{lesson.objectives.map((o, i) => <li key={i}>{o[lang]}</li>)}</ul></div>
        {lesson.prerequisites.length > 0 && (
          <div className="text-sm"><span className="text-xs font-bold uppercase text-muted">{lang === 'hi' ? 'Pehle seekho' : 'Learn first'}: </span>
            {lesson.prerequisites.map((p) => { const l = all.find((x) => x.id === p)!; return <Link key={p} to={`${base}/${p}`} className="mr-2 text-brand">{l.title[lang]}</Link> })}</div>
        )}
      </Card>

      {t.sections.map((s, i) => (
        <Card key={i} className="space-y-2 p-4">
          <h3 className="text-lg font-bold">{i + 1}. {s.title[lang]}</h3>
          <p className="text-sm leading-relaxed">{s.body[lang]}</p>
          {s.code && <CodeBlock code={s.code.code} lang={s.code.lang} />}
        </Card>
      ))}

      <Card className="space-y-2 p-4">
        <h3 className="font-bold">{lang === 'hi' ? 'Zaruri terms' : 'Key terms'}</h3>
        <dl className="grid gap-2 sm:grid-cols-2">
          {t.terms.map((x) => <div key={x.term} className="rounded-lg bg-panel2 p-2 text-sm"><dt className="font-semibold">{x.term}</dt><dd className="text-muted">{lang === 'hi' ? x.hi : x.en}</dd></div>)}
        </dl>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-2 p-4">
          <h3 className="flex items-center gap-2 font-bold"><AlertTriangle size={16} className="text-amber-500" />{lang === 'hi' ? 'Aam galtiyan' : 'Common mistakes'}</h3>
          <ul className="space-y-2 text-sm">{t.mistakes.map((m, i) => <li key={i} className="rounded-lg bg-panel2 p-2"><b>{m.problem[lang]}</b><br /><span className="text-muted">{m.fix[lang]}</span></li>)}</ul>
        </Card>
        <Card className="space-y-2 p-4">
          <h3 className="flex items-center gap-2 font-bold"><Lightbulb size={16} className="text-emerald-500" />{lang === 'hi' ? 'Best practices' : 'Best practices'}</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">{t.practices.map((p, i) => <li key={i}>{p[lang]}</li>)}</ul>
        </Card>
      </div>

      <Card className="space-y-2 p-4">
        <h3 className="flex items-center gap-2 font-bold"><ShieldCheck size={16} className="text-brand" />{lang === 'hi' ? 'Security, performance, accessibility, SEO' : 'Security, performance, accessibility and SEO notes'}</h3>
        <ul className="space-y-2 text-sm">{t.notes.map((n, i) => <li key={i}><Badge tone="blue">{n.label}</Badge> <span className="ml-1">{n.text[lang]}</span></li>)}</ul>
      </Card>
    </div>
  )
}
