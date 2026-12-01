import { readLS } from '../../hooks/useLocalStorage'
import { useApp } from '../../lib/AppState'
import { FLAT_LESSONS, findLesson } from './courses'

// Where "Start / Resume Learning" should go: the last opened lesson if unfinished, else the first unfinished one.
export function useResumeTarget() {
  const { completed } = useApp()
  const lastId = readLS<string | null>('lastLesson', null)
  const last = findLesson(lastId ?? undefined)?.lesson
  const firstOpen = FLAT_LESSONS.find((l) => !completed.includes(l.id))
  const target = last && !completed.includes(last.id) ? last : firstOpen ?? FLAT_LESSONS[0]
  const started = !!lastId || completed.some((id) => FLAT_LESSONS.some((l) => l.id === id))
  const allDone = FLAT_LESSONS.every((l) => completed.includes(l.id))
  return { target, label: allDone ? 'Review lessons' : started ? 'Resume Learning' : 'Start Learning' }
}
