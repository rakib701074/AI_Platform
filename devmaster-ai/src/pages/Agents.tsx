import { useState } from 'react'
import { Bot, Send } from 'lucide-react'
import { AGENTS, type Agent } from '../data/agents'
import { Badge, Btn, Card, DemoBadge, Modal, PageHeader } from '../components/common/ui'
import { useApp } from '../lib/AppState'

function AgentModal({ agent, onClose }: { agent: Agent | null; onClose: () => void }) {
  const [asked, setAsked] = useState(false)
  const [text, setText] = useState('')
  const [sent, setSent] = useState<string | null>(null)
  const close = () => { setAsked(false); setSent(null); setText(''); onClose() }
  return (
    <Modal open={!!agent} onClose={close} title={agent?.name ?? ''}>
      {agent && (
        <div className="space-y-3 text-sm">
          <p>{agent.role}</p>
          <div className="flex flex-wrap gap-1">{agent.skills.map((s) => <Badge key={s} tone="purple">{s}</Badge>)}</div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-500">
            DEMO: no LLM is connected in Phase 1. Replies below are pre-written samples.
          </div>
          <div className="rounded-xl bg-panel2 p-3"><span className="text-xs text-muted">Sample prompt</span><p className="font-medium">{agent.sample}</p></div>
          {!asked ? <Btn onClick={() => setAsked(true)}><Send size={14} />Show sample reply</Btn>
            : <div className="rounded-xl border border-line p-3"><span className="text-xs text-muted">Sample reply</span><p>{agent.reply}</p></div>}
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) setSent(text) }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your own question…" className="flex-1 rounded-lg border border-line bg-bg px-3 py-2 outline-none focus:border-brand" />
            <Btn type="submit" variant="ghost">Send</Btn>
          </form>
          {sent && <p className="rounded-xl bg-panel2 p-3 text-muted">Your question was “{sent}”. A real answer needs the LLM integration planned for a later phase (e.g. POST /api/agents/{'{agent}'}/chat on the future Laravel backend).</p>}
        </div>
      )}
    </Modal>
  )
}

export default function Agents() {
  const [open, setOpen] = useState<Agent | null>(null)
  const { log } = useApp()
  return (
    <>
      <PageHeader title="AI Agent Team" subtitle="22 specialist agents - sample responses only in this MVP" icon={Bot} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {AGENTS.map((a) => (
          <Card key={a.name} className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold">{a.name}</h3><DemoBadge />
            </div>
            <p className="text-sm text-muted">{a.role}</p>
            <div className="flex flex-wrap gap-1">{a.skills.map((s) => <Badge key={s} tone="blue">{s}</Badge>)}</div>
            <div className="mt-auto flex items-center justify-between pt-1">
              <span className="text-xs text-muted">Status: sample replies, LLM not connected</span>
              <Btn onClick={() => { setOpen(a); log(`Opened agent: ${a.name}`) }}>Open Agent</Btn>
            </div>
          </Card>
        ))}
      </div>
      <AgentModal agent={open} onClose={() => setOpen(null)} />
    </>
  )
}
