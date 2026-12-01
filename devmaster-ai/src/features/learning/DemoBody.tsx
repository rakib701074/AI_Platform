import { Badge, Card, CodeBlock } from '../../components/common/ui'
import type { CodeExample, Command, Practice } from './courseTypes'
import CommandList from './CommandList'
import PracticeBox from './PracticeBox'

/** Live Demo tab content: real code, copyable commands, runs only where supported, debugging and exercise. */
export default function DemoBody({ intro, sandbox, code, commands, commandsId, debug, debugId, outputNotes, practice, practiceId }: {
  intro?: string; sandbox?: 'browser' | 'terminal'; code: CodeExample[]; commands: Command[]; commandsId: string
  debug?: Command[]; debugId?: string; outputNotes?: string[]; practice: Practice; practiceId: string
}) {
  return (
    <div className="space-y-4">
      <Card className="space-y-1 p-4 text-sm">
        <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">How this demo runs</h3>
          {sandbox && <Badge tone={sandbox === 'browser' ? 'green' : 'amber'}>{sandbox === 'browser' ? 'Runs in the browser (real)' : 'Terminal required'}</Badge>}</div>
        <p className="text-muted">{intro ?? 'Steps marked “Runs in browser” really execute and their real output appears in the Live preview on the right. Terminal steps are copy-only: the expected output is shown but never presented as a result. Destructive commands are never run for you.'}</p>
      </Card>
      {code.map((c) => <div key={c.title} className="space-y-1"><h4 className="text-sm font-semibold">{c.title}</h4><CodeBlock code={c.code} lang={c.lang} />{c.note && <p className="text-xs text-muted">{c.note}</p>}</div>)}
      <div className="space-y-2"><h3 className="font-bold">Commands, step by step</h3><CommandList lessonId={commandsId} commands={commands} /></div>
      {outputNotes && outputNotes.length > 0 && <Card className="space-y-1 p-4 text-sm"><h4 className="font-bold">Understanding the output</h4><ul className="list-disc pl-5 text-muted">{outputNotes.map((n) => <li key={n}>{n}</li>)}</ul></Card>}
      {debug && debug.length > 0 && debugId && <div className="space-y-2"><h3 className="font-bold">Debugging examples</h3><CommandList lessonId={debugId} commands={debug} /></div>}
      <Card className="space-y-2 p-4"><h3 className="font-bold">Practical exercise</h3><PracticeBox lessonId={practiceId} practice={practice} /></Card>
    </div>
  )
}
