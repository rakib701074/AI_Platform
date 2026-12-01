import { useRef, useState } from 'react'
import { GraduationCap, Send } from 'lucide-react'
import { Btn, Card, DemoBadge, PageHeader } from '../components/common/ui'
import { useApp } from '../lib/AppState'

// Local keyword knowledge base. This is NOT an LLM.
const KB: { keys: string[]; answer: string }[] = [
  { keys: ['dns'], answer: 'DNS domain name (jaise example.com) ko IP address mein badalta hai - internet ki phone book. Browser pehle cache dekhta hai, phir resolver se poochta hai.' },
  { keys: ['http', 'https'], answer: 'HTTP client-server ki language hai. HTTPS = HTTP + TLS encryption, jisse beech mein koi data padh nahi sakta.' },
  { keys: ['closure'], answer: 'Closure ek function hai jo apne bante waqt ke scope ke variables yaad rakhta hai, bhale hi outer function khatam ho chuka ho.' },
  { keys: ['promise', 'async', 'await'], answer: 'Promise future ki value hai (pending, fulfilled, rejected). async/await usi ko sync jaisa likhne ka saaf tareeka hai.' },
  { keys: ['react', 'state', 'props'], answer: 'Props parent se child ko aate hain (read-only). State component ka apna data hai; badalne par UI dobara render hota hai.' },
  { keys: ['laravel', 'eloquent'], answer: 'Laravel ek PHP framework hai (MVC). Eloquent uska ORM hai: table = model, relation = hasMany/belongsTo. N+1 se bachne ke liye with() use karo.' },
  { keys: ['sql', 'join', 'mysql'], answer: 'JOIN do tables ko common column (foreign key) par jodta hai. MySQL Database Lab mein JOIN queries try karo.' },
  { keys: ['otp'], answer: 'OTP server par secure random se banta hai, hash karke expiry ke saath save hota hai, aur attempts limited hote hain. Auth Lab mein simulation hai.' },
  { keys: ['docker', 'container'], answer: 'Docker app ko uski dependencies ke saath container mein pack karta hai taaki har jagah same chale.' },
  { keys: ['git', 'commit', 'branch'], answer: 'Git code ke versions save karta hai. Commit = snapshot, branch = alag line of work, PR = merge se pehle review.' },
  { keys: ['sql injection', 'injection', 'security', 'xss'], answer: 'Injection se bachne ke liye prepared statements use karo; XSS ke liye output escape karo; aur HTTPS + rate limiting lagao.' },
]
const FALLBACK = 'Ye topic mere local demo knowledge base mein nahi hai. Real AI Teacher (LLM) agle phase mein connect hoga. Tab tak Roadmap ya Academy pages dekho.'

interface Msg { from: 'me' | 'bot'; text: string }

export default function AITeacher() {
  const { log } = useApp()
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', text: 'Namaste! Main demo AI Teacher hoon. Mere paas kuch pre-written answers hain (DNS, HTTP, closure, async, React, Laravel, SQL, OTP, Docker, Git, security).' }])
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)

  const ask = (q: string) => {
    const t = q.trim()
    if (!t) return
    const hit = KB.find((k) => k.keys.some((key) => t.toLowerCase().includes(key)))
    setMsgs((m) => [...m, { from: 'me', text: t }, { from: 'bot', text: hit ? hit.answer : FALLBACK }])
    setText(''); log(`Asked AI Teacher: ${t.slice(0, 40)}`)
    setTimeout(() => end.current?.scrollIntoView({ behavior: 'smooth' }), 50)
  }

  return (
    <>
      <PageHeader title="AI Teacher" icon={GraduationCap} subtitle="Ask doubts in Hinglish - local keyword answers only" actions={<DemoBadge />} />
      <Card className="flex h-[60vh] flex-col">
        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {msgs.map((m, i) => (
            <div key={i} className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${m.from === 'me' ? 'grad-bg ml-auto text-white' : 'bg-panel2'}`}>{m.text}</div>
          ))}
          <div ref={end} />
        </div>
        <div className="mt-3 flex flex-wrap gap-1">{['What is DNS?', 'Explain closure', 'What is Eloquent?', 'How does OTP work?'].map((q) => <Btn key={q} variant="ghost" onClick={() => ask(q)}>{q}</Btn>)}</div>
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(text) }}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Apna doubt likho…" aria-label="Your question" className="flex-1 rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-brand" />
          <Btn type="submit" disabled={!text.trim()}><Send size={15} />Ask</Btn>
        </form>
      </Card>
    </>
  )
}
