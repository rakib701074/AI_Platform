import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { LS_PREFIX, readLS, useLocalStorage } from '../hooks/useLocalStorage'
import { normalizeLang, type Lang } from './i18n'
import type { Activity } from '../types'

export interface Toast { id: number; text: string }

interface AppState {
  theme: 'dark' | 'light'
  toggleTheme: () => void
  userName: string
  setUserName: (n: string) => void
  completed: string[]
  toggleLesson: (id: string, title: string) => void
  bookmarks: string[]
  toggleBookmark: (id: string) => void
  notes: Record<string, string>
  setNote: (id: string, text: string) => void
  activity: Activity[]
  log: (text: string) => void
  weakTopics: Record<string, number>
  recordScore: (topic: string, score: number) => void
  dailyGoal: number
  setDailyGoal: (n: number) => void
  completedDates: Record<string, string>
  resetAll: () => void
  lang: Lang
  setLang: (l: Lang) => void
}

const Ctx = createContext<AppState | null>(null)

export function useApp() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useApp must be used inside AppProvider')
  return c
}

const today = () => new Date().toISOString().slice(0, 10)

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useLocalStorage<'dark' | 'light'>('theme', 'dark')
  const [userName, setUserName] = useLocalStorage('userName', 'Developer')
  const [completed, setCompleted] = useLocalStorage<string[]>('completed', [])
  const [completedDates, setDates] = useLocalStorage<Record<string, string>>('completedDates', {})
  const [bookmarks, setBookmarks] = useLocalStorage<string[]>('bookmarks', [])
  const [notes, setNotes] = useLocalStorage<Record<string, string>>('notes', {})
  const [activity, setActivity] = useLocalStorage<Activity[]>('activity', [])
  const [weakTopics, setWeak] = useLocalStorage<Record<string, number>>('weakTopics', {})
  const [dailyGoal, setDailyGoal] = useLocalStorage('dailyGoal', 3)

  // Global language. First run inherits the earlier Cloud-workflow-only choice (dm.lang.cloud) so nobody loses a saved preference.
  const [langRaw, setLangRaw] = useLocalStorage<string>('lang', normalizeLang(readLS('lang.cloud', 'en')))
  const lang = normalizeLang(langRaw)
  const setLang = useCallback((l: Lang) => setLangRaw(l), [setLangRaw])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])
  useEffect(() => { document.documentElement.dataset.lang = lang }, [lang])

  const log = useCallback(
    (text: string) =>
      setActivity((a) => [{ id: crypto.randomUUID(), text, at: Date.now() }, ...a].slice(0, 30)),
    [setActivity],
  )

  const toggleLesson = useCallback(
    (id: string, title: string) => {
      const done = completed.includes(id)
      setCompleted(done ? completed.filter((x) => x !== id) : [...completed, id])
      setDates((d) => {
        const n = { ...d }
        if (done) delete n[id]
        else n[id] = today()
        return n
      })
      log(done ? `Marked "${title}" as pending` : `Completed lesson: ${title}`)
    },
    [completed, setCompleted, setDates, log],
  )

  const toggleBookmark = useCallback(
    (id: string) =>
      setBookmarks((b) => (b.includes(id) ? b.filter((x) => x !== id) : [...b, id])),
    [setBookmarks],
  )

  const setNote = useCallback(
    (id: string, text: string) => setNotes((n) => ({ ...n, [id]: text })),
    [setNotes],
  )

  const recordScore = useCallback(
    (topic: string, score: number) => {
      setWeak((w) => ({ ...w, [topic]: score }))
      log(`Interview practice: ${topic} scored ${score}/10`)
    },
    [setWeak, log],
  )

  const resetAll = useCallback(() => {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(LS_PREFIX))
      .forEach((k) => localStorage.removeItem(k))
    window.location.reload()
  }, [])

  const value = useMemo<AppState>(
    () => ({
      theme, toggleTheme: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
      userName, setUserName, completed, toggleLesson, bookmarks, toggleBookmark, notes, setNote,
      activity, log, weakTopics, recordScore, dailyGoal, setDailyGoal, completedDates, resetAll, lang, setLang,
    }),
    [theme, setTheme, userName, setUserName, completed, toggleLesson, bookmarks, toggleBookmark,
      notes, setNote, activity, log, weakTopics, recordScore, dailyGoal, setDailyGoal, completedDates, resetAll, lang, setLang],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
