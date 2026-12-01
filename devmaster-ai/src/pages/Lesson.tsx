import { useEffect } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, CheckCircle2, Circle } from 'lucide-react'
import { Accordion, Badge, Btn, ProgressBar } from '../components/common/ui'
import { findLesson } from '../features/learning/courses'
import DemoBody from '../features/learning/DemoBody'
import LearningWorkspace from '../features/learning/LearningWorkspace'
import { LESSON_TOPIC } from '../features/learning/lessonTopics'
import TheoryBody from '../features/learning/TheoryBody'
import { topicById } from '../features/mastery/topics'
import { useApp } from '../lib/AppState'
import { LS_PREFIX } from '../hooks/useLocalStorage'

export default function Lesson() {
  const { lessonId } = useParams()
  const ref = findLesson(lessonId)
  const { completed, toggleLesson, log, bookmarks, toggleBookmark, notes, setNote } = useApp()
  const navigate = useNavigate()

  useEffect(() => {
    if (!ref) return
    try { localStorage.setItem(LS_PREFIX + 'lastLesson', JSON.stringify(ref.lesson.id)) } catch { /* storage unavailable */ }
    log(`Opened lesson: ${ref.lesson.title}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref?.lesson.id])

  if (!ref) return <Navigate to="/learn" replace />
  const { course, module, lesson, index, flat } = ref
  const prev = flat[index - 1]
  const next = flat[index + 1]
  const done = completed.includes(lesson.id)
  const marked = bookmarks.includes(lesson.id)
  const courseDone = flat.filter((l) => completed.includes(l.id)).length
  const map = LESSON_TOPIC[lesson.id]
  const topic = map ? topicById(map.topicId) : undefined
  const steps = lesson.steps.map((s, i) => ({ ...s, node: lesson.stepNodes?.[i] }))

  return (
    <div key={lesson.id}>
      <div className="mb-4 space-y-2">
        <p className="text-xs text-muted"><Link to="/learn" className="hover:text-brand">{course.title}</Link> › {module.title} › <b className="text-fg">{lesson.title}</b></p>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0"><h1 className="text-2xl font-bold tracking-tight">{lesson.title}</h1>
            <p className="text-sm text-muted">Lesson {index + 1} of {flat.length} - Now learning: <b className="text-fg">{lesson.title}</b>{next ? <> - Next: <b className="text-fg">{next.title}</b></> : ' - last lesson in this course'}</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={done ? 'green' : 'gray'}>{done ? 'Completed' : 'In progress'}</Badge>
            <Btn variant="ghost" onClick={() => toggleBookmark(lesson.id)} title={marked ? 'Remove bookmark' : 'Bookmark this lesson'}>{marked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}{marked ? 'Bookmarked' : 'Bookmark'}</Btn>
            <Btn variant={done ? 'ghost' : 'primary'} onClick={() => toggleLesson(lesson.id, lesson.title)}>{done ? <CheckCircle2 size={15} /> : <Circle size={15} />}{done ? 'Completed - undo' : 'Mark Complete'}</Btn>
          </div>
        </div>
        <div className="flex items-center gap-3"><ProgressBar value={(courseDone / flat.length) * 100} className="max-w-xs" /><span className="text-xs text-muted">{courseDone}/{flat.length} lessons done in this course</span></div>
      </div>

      <LearningWorkspace
        scene={lesson.scene}
        showData={lesson.id === 'lsn-mysql'}
        theory={({ onStep, activeNode }) => (
          <TheoryBody intro={lesson.intro} steps={steps} example={lesson.example} topic={topic} onStep={onStep} activeNode={activeNode}
            topicNote={topic ? (map.loose ? `Extra theory below comes from the related interview topic "${topic.name}" (HTTP basics overlap; it is not an exact match for this lesson).` : `Extra theory below comes from the "${topic.name}" interview topic.`) : undefined} />
        )}
        demo={<DemoBody code={lesson.codeExamples} commands={lesson.commands} commandsId={lesson.id} practice={lesson.practice} practiceId={lesson.id} />}
        footer={<Accordion title="My notes (saved in this browser)">
          <textarea value={notes[lesson.id] ?? ''} onChange={(e) => setNote(lesson.id, e.target.value)} rows={4} aria-label="Lesson notes" placeholder="Is lesson se kya seekha…" className="w-full rounded-lg border border-line bg-bg p-2 text-sm outline-none focus:border-brand" /></Accordion>}
      />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Btn variant="ghost" disabled={!prev} onClick={() => prev && navigate(`/learn/${prev.id}`)}><ArrowLeft size={15} />{prev ? `Previous: ${prev.title}` : 'Previous lesson'}</Btn>
        {next
          ? <Btn onClick={() => { if (!done) toggleLesson(lesson.id, lesson.title); navigate(`/learn/${next.id}`) }}>{done ? 'Next' : 'Complete & Next'}: {next.title}<ArrowRight size={15} /></Btn>
          : <Btn onClick={() => { if (!done) toggleLesson(lesson.id, lesson.title); navigate('/learn') }}>{done ? 'Back to course' : 'Complete & finish course'}</Btn>}
      </div>
    </div>
  )
}
