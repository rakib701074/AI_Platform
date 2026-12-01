import { Pencil } from 'lucide-react'
import { Badge, Btn, Card, CodeBlock } from '../../components/common/ui'
import { useApp } from '../../lib/AppState'
import type { HtmlLesson } from './types'

// Numbered, visual steps. "Expected output" is the step's own code rendered live in a sandboxed iframe, not a screenshot.
export default function HtmlShowMe({ lesson, onTry }: { lesson: HtmlLesson; onTry: (code: string) => void }) {
  const { lang } = useApp()
  return (
    <div className="space-y-4">
      <Card className="p-4 text-sm"><p>{lang === 'hi' ? 'Har step mein: kya karna hai, code, aur expected output. Output niche browser mein asli render hota hai (sandboxed iframe), screenshot nahi.' : 'Each step shows what to do, the code, and the expected output. The output below is rendered for real in a sandboxed iframe, not a screenshot.'}</p></Card>
      <ol className="space-y-4">
        {lesson.showMe.steps.map((s, i) => (
          <li key={i}>
            <Card className="space-y-3 p-4">
              <div className="flex items-start gap-3">
                <span className="grad-bg grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white">{i + 1}</span>
                <div className="min-w-0 flex-1"><h3 className="font-bold">{s.title[lang]}</h3><p className="text-sm text-muted">{s.doIt[lang]}</p></div>
              </div>
              <div className="grid gap-3 lg:grid-cols-2">
                <div className="min-w-0 space-y-2"><div className="text-xs font-bold uppercase text-muted">{lang === 'hi' ? 'Code' : 'Code'}</div><CodeBlock code={s.code} lang="html" />
                  <Btn variant="ghost" onClick={() => onTry(s.code)}><Pencil size={14} />{lang === 'hi' ? 'Ye code editor mein try karo' : 'Try this code in the editor'}</Btn></div>
                <div className="min-w-0 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted">{lang === 'hi' ? 'Expected output' : 'Expected output'}<Badge tone="green">{lang === 'hi' ? 'Live render' : 'Live render'}</Badge></div>
                  <div className="h-44 overflow-hidden rounded-xl border border-line bg-white"><iframe title={`Output of step ${i + 1}`} sandbox="allow-scripts" srcDoc={s.code} loading="lazy" className="h-full w-full" /></div>
                  <p className="text-sm"><b>{lang === 'hi' ? 'Dikhna chahiye' : 'You should see'}:</b> {s.expected[lang]}</p>
                </div>
              </div>
            </Card>
          </li>
        ))}
      </ol>
      <Card className="space-y-2 p-4">
        <h3 className="font-bold">{lang === 'hi' ? 'Common mistakes aur troubleshooting' : 'Common mistakes and troubleshooting'}</h3>
        <ul className="space-y-2 text-sm">{lesson.showMe.troubleshooting.map((m, i) => <li key={i} className="rounded-lg bg-panel2 p-2"><b>{m.problem[lang]}</b><br /><span className="text-muted">{m.fix[lang]}</span></li>)}</ul>
      </Card>
    </div>
  )
}
