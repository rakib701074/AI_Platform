import { Bookmark, BookmarkCheck, CheckCircle2, Circle } from 'lucide-react'
import type { Topic } from '../../types'
import { Badge, Btn, CodeBlock, Modal } from '../../components/common/ui'
import { useApp } from '../../lib/AppState'
import TopicModes from '../roadmap/TopicModes'
import { TOPIC_LINKS } from '../roadmap/meta'

export function TopicModal({ topic, onClose }: { topic: Topic | null; onClose: () => void }) {
  const { completed, toggleLesson, bookmarks, toggleBookmark, notes, setNote } = useApp()
  const done = topic ? completed.includes(topic.id) : false
  const marked = topic ? bookmarks.includes(topic.id) : false
  return (
    <Modal open={!!topic} onClose={onClose} title={topic?.name ?? ''} wide>
      {topic && (
        <div className="space-y-4 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={topic.status === 'available' ? 'green' : 'gray'}>{topic.status === 'available' ? 'Sample lesson available' : 'Planned module'}</Badge>
            <Badge tone="purple">{topic.difficulty}</Badge>
          </div>
          <p>{topic.hinglish}</p>
          {topic.code ? <CodeBlock code={topic.code} />
            : <p className="rounded-xl border border-dashed border-line p-3 text-muted">The full lesson for this topic is planned. For now you get the summary, practical exercise and notes.</p>}
          <div className="rounded-xl bg-panel2 p-3"><span className="text-xs font-semibold uppercase text-muted">Practical exercise</span><p>{topic.exercise}</p></div>
          <TopicModes topicName={topic.name} hasSampleCode={!!topic.code} />
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-muted" htmlFor="topic-note">Your notes (saved in this browser)</label>
            <textarea id="topic-note" value={notes[topic.id] ?? ''} onChange={(e) => setNote(topic.id, e.target.value)} rows={3}
              className="w-full rounded-lg border border-line bg-bg p-2 outline-none focus:border-brand" placeholder="Write what you learned…" />
          </div>
          <div className="flex flex-wrap gap-2">
            {topic.status === 'available' && TOPIC_LINKS[topic.name]?.verified && (
              <p className="w-full rounded-lg bg-panel2 p-2 text-xs text-muted">{done ? 'Completed: you passed this lesson\'s tasks and quiz.' : 'Completed automatically when you pass the lesson\'s practical task and quiz. There is no manual button for this topic.'}</p>
            )}
            {topic.status === 'available' && !TOPIC_LINKS[topic.name]?.verified && (
              <Btn onClick={() => toggleLesson(topic.id, topic.name)}>{done ? <CheckCircle2 size={15} /> : <Circle size={15} />}{done ? 'Completed - undo' : 'Mark as complete'}</Btn>
            )}
            <Btn variant="ghost" onClick={() => toggleBookmark(topic.id)}>{marked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}{marked ? 'Bookmarked' : 'Bookmark'}</Btn>
          </div>
        </div>
      )}
    </Modal>
  )
}
