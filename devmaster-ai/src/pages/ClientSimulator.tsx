import { useState } from 'react'
import { MessagesSquare } from 'lucide-react'
import { Btn, Card, DemoBadge, PageHeader } from '../components/common/ui'
import { useApp } from '../lib/AppState'
import { ROLES, SIM, type Role } from '../features/builder/simulator'

// Scripted role-play (not an AI): the counterpart role changes, the scenario packs and scores are fixed.
export default function ClientSimulator() {
  const { log } = useApp()
  const [role, setRole] = useState<Role>('Client')
  const [si, setSi] = useState(0)
  const [ti, setTi] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [total, setTotal] = useState(0)
  const list = SIM[role]
  const sc = list[Math.min(si, list.length - 1)]
  const done = ti >= sc.turns.length
  const max = sc.turns.length * 2
  const turn = sc.turns[ti]
  const reset = (r: Role, n: number) => { setRole(r); setSi(n); setTi(0); setPicked(null); setTotal(0) }

  return (
    <>
      <PageHeader title="Client Simulator" icon={MessagesSquare} subtitle="Practise real conversations with a client, PM, architect, designer, developer, QA and security reviewer" actions={<DemoBadge />} />
      <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="Role to practise with">
        {ROLES.map((r) => <Btn key={r} variant={r === role ? 'primary' : 'ghost'} onClick={() => reset(r, 0)}>{r}</Btn>)}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">{list.map((s, i) => <Btn key={s.title} variant={i === si ? 'primary' : 'ghost'} onClick={() => reset(role, i)}>{s.title}</Btn>)}</div>
      <Card className="space-y-4">
        <p className="text-sm text-muted">Scenario: {sc.brief} (scripted responses and fixed scores - not a live AI)</p>
        {done ? (
          <div className="space-y-2 text-center">
            <p className="grad-text text-4xl font-extrabold">{total}/{max}</p>
            <p className="text-sm">{total >= max - 1 ? 'Excellent handling!' : total >= max / 2 ? 'Good - review the feedback and try for a perfect run.' : 'Keep practising: ask clarifying questions, give options and set clear boundaries.'}</p>
            <Btn onClick={() => reset(role, si)}>Try again</Btn>
          </div>
        ) : (
          <>
            <div className="max-w-[85%] rounded-2xl bg-panel2 px-4 py-3 text-sm"><b className="mr-1">{turn.who}:</b>{turn.says}</div>
            <div className="space-y-2">
              {turn.choices.map((c, i) => (
                <button key={i} disabled={picked !== null} onClick={() => { setPicked(i); setTotal(total + c.score); log(`Practised: ${role} scenario`) }}
                  className={`block w-full rounded-xl border px-4 py-3 text-left text-sm transition ${picked === i ? (c.score === 2 ? 'border-emerald-500 bg-emerald-500/10' : c.score === 1 ? 'border-amber-500 bg-amber-500/10' : 'border-rose-500 bg-rose-500/10') : 'border-line hover:border-brand'}`}>
                  {c.text}{picked === i && <span className="mt-1 block text-xs text-muted">{c.feedback} (+{c.score})</span>}
                </button>
              ))}
            </div>
            {picked !== null && <Btn onClick={() => { setTi(ti + 1); setPicked(null) }}>{ti + 1 === sc.turns.length ? 'See score' : 'Next'}</Btn>}
          </>
        )}
      </Card>
    </>
  )
}
