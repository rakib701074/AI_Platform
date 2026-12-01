import { useCallback, useEffect, useState } from 'react'
import { LS_PREFIX, readLS, useLocalStorage } from '../../hooks/useLocalStorage'
import { EMPTY_PROGRESS } from './readiness'
import type { TopicProgress } from './types'

export function useMastery() {
  const [all, setAll] = useLocalStorage<Record<string, TopicProgress>>('mastery', {})
  const get = useCallback((id: string): TopicProgress => ({ ...EMPTY_PROGRESS, ...(all[id] ?? {}) }), [all])
  const update = useCallback((id: string, fn: (p: TopicProgress) => Partial<TopicProgress>) =>
    setAll((cur) => { const p = { ...EMPTY_PROGRESS, ...(cur[id] ?? {}) }; return { ...cur, [id]: { ...p, ...fn(p) } } }), [setAll])
  const recordAttempt = useCallback((topicId: string, qid: string, score: number) =>
    update(topicId, (p) => ({ attempts: { ...p.attempts, [qid]: Math.max(p.attempts[qid] ?? 0, score) } })), [update])
  return { all, get, update, recordAttempt }
}

/**
 * Other components (CommandList, PracticeBox) write these maps to localStorage directly,
 * so the readiness view re-reads them periodically instead of owning a second copy of the state.
 */
export function useLsSnapshot<T>(key: string, fallback: T, ms = 700): T {
  const [v, setV] = useState<T>(() => readLS<T>(key, fallback))
  useEffect(() => {
    const t = setInterval(() => {
      const raw = localStorage.getItem(LS_PREFIX + key)
      setV((cur) => (JSON.stringify(cur) === (raw ?? JSON.stringify(fallback)) ? cur : readLS<T>(key, fallback)))
    }, ms)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ms])
  return v
}
