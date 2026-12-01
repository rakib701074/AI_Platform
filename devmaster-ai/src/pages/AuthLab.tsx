import { useEffect, useState } from 'react'
import { CheckCircle2, KeyRound, Lock, MessageCircle, Smartphone, Mail, XCircle } from 'lucide-react'
import { Badge, Btn, Card, CodeBlock, DemoBadge, PageHeader, Tabs } from '../components/common/ui'

const TABS = ['OTP Simulator', 'Sessions & Cookies', 'RBAC'] as const
const CHANNELS = [
  { id: 'Email OTP', icon: Mail, future: 'SMTP / Resend' },
  { id: 'SMS OTP', icon: Smartphone, future: 'MSG91 / Twilio' },
  { id: 'WhatsApp OTP', icon: MessageCircle, future: 'Meta Business API' },
  { id: 'Password reset', icon: KeyRound, future: 'Email + signed reset link' },
  { id: 'Two-factor (2FA)', icon: Lock, future: 'TOTP app / SMS fallback' },
] as const

const TTL = 60, COOLDOWN = 20, MAX_ATTEMPTS = 3

function OtpSimulator() {
  const [channel, setChannel] = useState<(typeof CHANNELS)[number]>(CHANNELS[0])
  const [otp, setOtp] = useState('')
  const [sentAt, setSentAt] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const [input, setInput] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [status, setStatus] = useState<'idle' | 'sent' | 'verified' | 'locked'>('idle')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [lastResend, setLastResend] = useState(0)

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t) }, [])
  const remaining = sentAt ? Math.max(0, TTL - Math.floor((now - sentAt) / 1000)) : 0
  const cooldown = Math.max(0, COOLDOWN - Math.floor((now - lastResend) / 1000))
  const expired = status === 'sent' && remaining === 0

  const send = () => {
    // Demo only: random client-side code, nothing is sent anywhere.
    setOtp(String(Math.floor(100000 + Math.random() * 900000)))
    setSentAt(Date.now()); setLastResend(Date.now()); setAttempts(0); setInput(''); setStatus('sent')
    setMsg({ ok: true, text: `DEMO: no real ${channel.id} was sent. The code is shown below.` })
  }
  const reset = () => { setStatus('idle'); setSentAt(null); setMsg(null); setInput(''); setAttempts(0); setOtp('') }
  const verify = () => {
    if (expired) return setMsg({ ok: false, text: 'OTP expired. Request a new one.' })
    if (input === otp) { setStatus('verified'); return setMsg({ ok: true, text: 'Correct OTP - verified!' }) }
    const n = attempts + 1
    setAttempts(n)
    if (n >= MAX_ATTEMPTS) { setStatus('locked'); return setMsg({ ok: false, text: `Wrong OTP. Attempt limit (${MAX_ATTEMPTS}) reached - locked. A real system would block for a while.` }) }
    setMsg({ ok: false, text: `Wrong OTP. ${MAX_ATTEMPTS - n} attempt(s) left.` })
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="space-y-4 lg:col-span-2">
        <div className="flex flex-wrap gap-2">
          {CHANNELS.map((c) => (
            <Btn key={c.id} variant={c.id === channel.id ? 'primary' : 'ghost'} onClick={() => { setChannel(c); reset() }}><c.icon size={14} />{c.id}</Btn>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-500"><DemoBadge />Simulation only. No SMS, email or WhatsApp message is sent and no provider credentials exist in this app.</div>
        {status === 'idle' && <Btn onClick={send}>Send {channel.id}</Btn>}
        {status !== 'idle' && (
          <div className="space-y-3">
            <div className="rounded-xl bg-panel2 p-3 text-sm">
              <span className="text-xs text-muted">Simulated message inbox</span>
              <p>Your DevMaster verification code is <b className="font-mono text-lg tracking-widest">{otp}</b></p>
              <div className="mt-1 flex flex-wrap gap-2 text-xs">
                <Badge tone={expired ? 'red' : 'blue'}>{expired ? 'Expired' : `Expires in ${remaining}s`}</Badge>
                <Badge tone="gray">Attempts: {attempts}/{MAX_ATTEMPTS}</Badge>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <input value={input} onChange={(e) => setInput(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="Enter 6-digit OTP" aria-label="OTP"
                disabled={status === 'verified' || status === 'locked'} className="w-44 rounded-lg border border-line bg-bg px-3 py-2 font-mono tracking-widest outline-none focus:border-brand" />
              <Btn onClick={verify} disabled={input.length !== 6 || status === 'verified' || status === 'locked'}>Verify</Btn>
              <Btn variant="ghost" onClick={send} disabled={cooldown > 0}>{cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}</Btn>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="text-muted">Try scenarios:</span>
              <Btn variant="ghost" onClick={() => setInput(otp)}>Fill correct OTP</Btn>
              <Btn variant="ghost" onClick={() => setInput(otp === '000000' ? '111111' : '000000')}>Fill wrong OTP</Btn>
              <Btn variant="ghost" onClick={() => setSentAt(Date.now() - TTL * 1000)}>Simulate expiry</Btn>
              <Btn variant="ghost" onClick={reset}>Start over</Btn>
            </div>
          </div>
        )}
        {msg && <p className={`flex items-center gap-2 text-sm ${msg.ok ? 'text-emerald-500' : 'text-rose-500'}`}>{msg.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}{msg.text}</p>}
      </Card>
      <Card className="space-y-2 text-sm">
        <h3 className="font-bold">{channel.id}: production checklist</h3>
        <p className="text-muted">Future provider: <b className="text-fg">{channel.future}</b></p>
        <ul className="list-disc space-y-1 pl-4">
          <li>Generate OTP with a cryptographically secure random source on the server.</li>
          <li>Store only a hash with expiry (e.g. 5 min).</li>
          <li>Limit attempts and resends; rate-limit per user and IP.</li>
          <li>Keep provider API keys in server-side .env, never in frontend code.</li>
          <li>Never log or return the OTP in API responses.</li>
        </ul>
      </Card>
    </div>
  )
}

function Sessions() {
  const [flags, setFlags] = useState({ HttpOnly: true, Secure: true, SameSite: true })
  const header = `Set-Cookie: sid=9f2c1a7e; Path=/; Max-Age=7200${flags.HttpOnly ? '; HttpOnly' : ''}${flags.Secure ? '; Secure' : ''}${flags.SameSite ? '; SameSite=Lax' : ''}`
  const why: Record<string, string> = {
    HttpOnly: 'JavaScript cannot read the cookie, so an XSS bug cannot steal the session.',
    Secure: 'Cookie is sent only over HTTPS, so it cannot be sniffed on the network.',
    SameSite: 'Cookie is not sent on most cross-site requests, which blunts CSRF.',
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="space-y-3 text-sm">
        <h3 className="font-bold">Login session lifecycle</h3>
        <ol className="list-decimal space-y-1 pl-4">
          <li>User submits credentials over HTTPS.</li><li>Server verifies the password hash and creates a session in Redis/DB.</li>
          <li>Server sends a Set-Cookie header with the session ID.</li><li>Browser attaches the cookie to every later request.</li>
          <li>Server looks up the session to know who the user is.</li><li>Logout (or expiry) destroys the session.</li>
        </ol>
      </Card>
      <Card className="space-y-3 text-sm">
        <h3 className="font-bold">Cookie flags playground</h3>
        {(Object.keys(flags) as (keyof typeof flags)[]).map((f) => (
          <label key={f} className="flex items-start gap-2"><input type="checkbox" checked={flags[f]} className="mt-1 accent-brand" onChange={() => setFlags({ ...flags, [f]: !flags[f] })} />
            <span><b>{f}</b> - {why[f]} {!flags[f] && <span className="text-rose-500">Risk: {f} disabled!</span>}</span></label>
        ))}
        <CodeBlock code={header} lang="http" />
      </Card>
    </div>
  )
}

const ROLES = ['Admin', 'Teacher', 'Student', 'Parent']
const PERMS = ['View students', 'Edit students', 'Manage fees', 'Enter marks', 'View own report']
const INITIAL: Record<string, boolean[]> = {
  Admin: [true, true, true, true, true], Teacher: [true, true, false, true, false],
  Student: [false, false, false, false, true], Parent: [false, false, false, false, true],
}

function Rbac() {
  const [m, setM] = useState(INITIAL)
  const [role, setRole] = useState('Teacher')
  const [tryPerm, setTryPerm] = useState<number | null>(null)
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="overflow-x-auto">
        <h3 className="mb-2 font-bold">Role-permission matrix</h3>
        <table className="w-full text-left text-sm">
          <thead><tr><th className="pb-2">Permission</th>{ROLES.map((r) => <th key={r} className="pb-2 text-center">{r}</th>)}</tr></thead>
          <tbody>{PERMS.map((p, pi) => (
            <tr key={p} className="border-t border-line"><td className="py-1.5">{p}</td>
              {ROLES.map((r) => <td key={r} className="text-center"><input type="checkbox" aria-label={`${r} ${p}`} className="accent-brand" checked={m[r][pi]}
                onChange={() => setM({ ...m, [r]: m[r].map((v, i) => (i === pi ? !v : v)) })} /></td>)}</tr>))}</tbody>
        </table>
      </Card>
      <Card className="space-y-3 text-sm">
        <h3 className="font-bold">Try an action as a role</h3>
        <select value={role} onChange={(e) => { setRole(e.target.value); setTryPerm(null) }} aria-label="Role" className="rounded-lg border border-line bg-panel px-3 py-2">{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
        <div className="flex flex-wrap gap-2">{PERMS.map((p, i) => <Btn key={p} variant="ghost" onClick={() => setTryPerm(i)}>{p}</Btn>)}</div>
        {tryPerm !== null && (m[role][tryPerm]
          ? <p className="flex items-center gap-2 text-emerald-500"><CheckCircle2 size={16} />200 OK - {role} may “{PERMS[tryPerm]}”.</p>
          : <p className="flex items-center gap-2 text-rose-500"><XCircle size={16} />403 Forbidden - {role} cannot “{PERMS[tryPerm]}”.</p>)}
        <p className="text-xs text-muted">In Laravel this is done with Gates/Policies; always enforce permissions on the server, not only by hiding buttons.</p>
      </Card>
    </div>
  )
}

export default function AuthLab() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('OTP Simulator')
  return (
    <>
      <PageHeader title="OTP & Authentication Lab" icon={KeyRound} subtitle="OTP flows, sessions, cookies and RBAC - all simulated" actions={<DemoBadge />} />
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
      {tab === 'OTP Simulator' ? <OtpSimulator /> : tab === 'Sessions & Cookies' ? <Sessions /> : <Rbac />}
    </>
  )
}
