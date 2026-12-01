import { Link } from 'react-router-dom'
import { Box, BookOpen, Play, Lock } from 'lucide-react'
import { Badge } from '../../components/common/ui'
import { modesFor } from './modes'

function Row({ icon: Icon, label, info }: { icon: typeof Box; label: string; info: string | null }) {
  return (
    <li className="flex items-center justify-between gap-2 rounded-lg bg-panel2 px-3 py-2">
      <span className="flex items-center gap-2"><Icon size={14} />{label}</span>
      {info ? <Badge tone="green">{info}</Badge> : <Badge tone="gray"><Lock size={10} className="mr-1" />Not available yet</Badge>}
    </li>
  )
}

// The three learning modes for a roadmap topic, shown only from real data.
export default function TopicModes({ topicName, hasSampleCode }: { topicName: string; hasSampleCode: boolean }) {
  const m = modesFor(topicName)
  if (!m.lesson && !m.mastery && !m.html && !m.css && !m.js) {
    return (
      <div className="space-y-2 rounded-xl border border-dashed border-line p-3">
        <div className="text-xs font-bold uppercase text-muted">Theory, 3D Working, Practical Live</div>
        <ul className="space-y-1 text-sm"><Row icon={BookOpen} label="Theory" info={null} /><Row icon={Box} label="3D Working" info={null} /><Row icon={Play} label="Practical Live" info={null} /></ul>
        <p className="text-xs text-muted">{hasSampleCode ? 'Only the sample code above exists for this topic.' : 'No lesson exists for this topic yet. It is not counted as learnable until one is written.'}</p>
      </div>
    )
  }
  return (
    <div className="space-y-3 rounded-xl border border-line p-3">
      <div className="text-xs font-bold uppercase text-muted">Theory, 3D Working, Practical Live</div>
      {m.css && (
        <div className="space-y-3">
          {m.css.lessons.map((l) => (
            <div key={l.id} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">CSS Course: {l.title}</span>
                <Link to={`/css/${l.id}`} className="grad-bg rounded-lg px-3 py-1.5 text-xs font-medium text-white">Open lesson</Link></div>
              <ul className="space-y-1 text-sm"><Row icon={BookOpen} label="Theory" info={l.modes.theory} /><Row icon={Box} label="3D Working" info={l.modes.threeD} /><Row icon={Play} label="Practical Live" info={l.modes.practical} /></ul>
            </div>
          ))}
          {m.css.verified && <p className="text-xs text-muted">{m.css.lessons.length > 1 ? `Completes only when all ${m.css.lessons.length} lessons pass their tasks and quizzes.` : 'Completion is decided by the lesson\'s task checks and quiz, not by a button.'}</p>}
        </div>
      )}
      {m.js && (
        <div className="space-y-3">
          {m.js.lessons.map((l) => (
            <div key={l.id} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">JavaScript Course: {l.title}</span>
                <Link to={`/javascript/${l.id}`} className="grad-bg rounded-lg px-3 py-1.5 text-xs font-medium text-white">Open lesson</Link></div>
              <ul className="space-y-1 text-sm"><Row icon={BookOpen} label="Theory" info={l.modes.theory} /><Row icon={Box} label="3D Working" info={l.modes.threeD} /><Row icon={Play} label="Practical Live" info={l.modes.practical} /></ul>
            </div>
          ))}
          {m.js.verified && <p className="text-xs text-muted">{m.js.lessons.length > 1 ? `Completes only when all ${m.js.lessons.length} lessons pass their tasks and quizzes.` : "Completion is decided by the lesson's task checks and quiz, not by a button."}</p>}
        </div>
      )}
      {m.html && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">HTML Course: {m.html.title}</span>
            <Link to={`/html/${m.html.id}`} className="grad-bg rounded-lg px-3 py-1.5 text-xs font-medium text-white">Open lesson</Link></div>
          <ul className="space-y-1 text-sm"><Row icon={BookOpen} label="Theory" info={m.html.modes.theory} /><Row icon={Box} label="3D Working" info={m.html.modes.threeD} /><Row icon={Play} label="Practical Live" info={m.html.modes.practical} /></ul>
          {m.html.verified && <p className="text-xs text-muted">Completion is decided by the lesson's task checks and quiz, not by a button.</p>}
        </div>
      )}
      {m.lesson && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">Lesson: {m.lesson.title}</span>
            <Link to={`/learn/${m.lesson.id}`} className="grad-bg rounded-lg px-3 py-1.5 text-xs font-medium text-white">Open lesson</Link></div>
          <ul className="space-y-1 text-sm"><Row icon={BookOpen} label="Theory" info={m.lesson.modes.theory} /><Row icon={Box} label="3D Working" info={m.lesson.modes.threeD} /><Row icon={Play} label="Practical Live" info={m.lesson.modes.practical} /></ul>
        </div>
      )}
      {m.mastery && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">Interview Mastery: {m.mastery.name}{m.loose && <span className="ml-1 text-xs font-normal text-muted">(related, not an exact match)</span>}</span>
            <Link to={`/interview-mastery/${m.mastery.id}`} className="rounded-lg border border-line bg-panel2 px-3 py-1.5 text-xs font-medium hover:border-brand">Open topic</Link></div>
          <ul className="space-y-1 text-sm"><Row icon={BookOpen} label="Theory" info={m.mastery.modes.theory} /><Row icon={Box} label="3D Working" info={m.mastery.modes.threeD} /><Row icon={Play} label="Practical Live" info={m.mastery.modes.practical} /></ul>
        </div>
      )}
    </div>
  )
}
