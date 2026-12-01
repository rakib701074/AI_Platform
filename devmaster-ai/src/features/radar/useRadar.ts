import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { readLS, useLocalStorage } from '../../hooks/useLocalStorage'
import { cached, readStore, TTL, type Res } from './cache'
import { budgetAllows, fetchHn, fetchNewRepos, fetchNpmDaily, fetchRepo, readBudget, type GhRepo, type HnData } from './api'
import { addSnapshot, daysSince, newRepoAlerts, npmGrowth, npmSurgeAlert, RULES, starJumpAlert, techStatus, trendScore, type Alert, type NpmGrowth, type Snapshot, type Status, type TrendScore } from './metrics'
import { WATCHLIST, type Tech } from './watchlist'

export interface RadarItem {
  tech: Tech
  gh: Res<GhRepo> | null
  npm: Res<number[]> | null
  hn: Res<HnData> | null
  growth: NpmGrowth | null
  score: TrendScore
  status: Status
  firstSeen: string | null
  starGrowth: { from: Snapshot; pct: number } | null
  stale: boolean
  updatedAt: number | null
}

export interface AlertState { alerts: Alert[]; dismissed: string[]; bookmarked: string[] }
export const EMPTY_ALERTS: AlertState = { alerts: [], dismissed: [], bookmarked: [] }

type Bucket = { gh?: Res<GhRepo>; npm?: Res<number[]>; hn?: Res<HnData> }

async function pool<T>(items: T[], n: number, fn: (x: T) => Promise<void>) {
  let i = 0
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const x = items[i++]; await fn(x) } }))
}

export const hasRadarCache = () => Object.keys(readStore()).length > 0

export function useRadar(autoLoad: 'always' | 'ifCached' | 'never' = 'always') {
  const [buckets, setBuckets] = useState<Record<string, Bucket>>({})
  const [search, setSearch] = useState<Res<GhRepo[]> | null>(null)
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [budget, setBudget] = useState(readBudget())
  const [snaps, setSnaps] = useLocalStorage<Record<string, Snapshot[]>>('radar.snaps', {})
  const [firstSeen, setFirstSeen] = useLocalStorage<Record<string, string>>('radar.firstSeen', {})
  const [alertState, setAlertState] = useLocalStorage<AlertState>('radar.alerts', EMPTY_ALERTS)
  const running = useRef(false)

  const load = useCallback(async (force = false) => {
    if (running.current) return
    running.current = true
    setLoading(true)
    type Task = { kind: 'gh' | 'npm' | 'hn' | 'search'; tech?: Tech }
    const tasks: Task[] = [{ kind: 'search' }]
    WATCHLIST.forEach((t) => {
      if (t.repo) tasks.push({ kind: 'gh', tech: t })
      if (t.npm) tasks.push({ kind: 'npm', tech: t })
      tasks.push({ kind: 'hn', tech: t })
    })
    setProgress({ done: 0, total: tasks.length })
    const put = (id: string, patch: Bucket) => setBuckets((b) => ({ ...b, [id]: { ...b[id], ...patch } }))
    const newSnaps: Record<string, Snapshot[]> = {}
    const newSeen: Record<string, string> = {}
    const snapBase = readLS<Record<string, Snapshot[]>>('radar.snaps', {})

    await pool(tasks, 4, async (task) => {
      const t = task.tech
      if (task.kind === 'search') {
        const since = new Date(Date.now() - RULES.DISCOVER_DAYS * 86400_000).toISOString().slice(0, 10)
        setSearch(await cached(`gh:search:${since}`, TTL.search, () => fetchNewRepos(since, RULES.DISCOVER_MIN_STARS), force))
      } else if (task.kind === 'gh' && t?.repo) {
        const r = await cached(`gh:${t.repo}`, TTL.github, () => fetchRepo(t.repo!), force)
        put(t.id, { gh: r })
        if (r.data && r.fetchedAt) {
          newSeen[t.id] = new Date(r.fetchedAt).toISOString().slice(0, 10)
          if (r.state === 'live') newSnaps[t.id] = addSnapshot(newSnaps[t.id] ?? snapBase[t.id] ?? [], r.data.stargazers_count, r.fetchedAt)
        }
      } else if (task.kind === 'npm' && t?.npm) {
        put(t.id, { npm: await cached(`npm:${t.npm}`, TTL.npm, () => fetchNpmDaily(t.npm!), force) })
      } else if (task.kind === 'hn' && t) {
        put(t.id, { hn: await cached(`hn:${t.hn}`, TTL.hn, () => fetchHn(t.hn), force) })
      }
      setProgress((p) => ({ ...p, done: p.done + 1 }))
    })

    if (Object.keys(newSnaps).length) setSnaps((s) => ({ ...s, ...newSnaps }))
    setFirstSeen((s) => ({ ...newSeen, ...s }))
    setBudget(readBudget())
    setLoading(false)
    running.current = false
  }, [setSnaps, setFirstSeen])

  useEffect(() => {
    if (autoLoad === 'always' || (autoLoad === 'ifCached' && hasRadarCache())) void load(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const items: RadarItem[] = useMemo(() => WATCHLIST.map((tech) => {
    const b = buckets[tech.id] ?? {}
    const gh = b.gh ?? null, npm = b.npm ?? null, hn = b.hn ?? null
    const growth = npm?.data ? npmGrowth(npm.data) : null
    const stars = gh?.data?.stargazers_count ?? null
    const score = trendScore({
      pushedDays: gh?.data ? daysSince(gh.data.pushed_at) : null,
      npmPct: growth?.pct ?? null,
      hnHits: hn?.data?.count30d ?? null,
    })
    const list = snaps[tech.id] ?? []
    const first = list[0]
    const age = first ? daysSince(first.date) : null
    const starGrowth = first && stars !== null && first.stars > 0 && age !== null && age >= 1 ? { from: first, pct: ((stars - first.stars) / first.stars) * 100 } : null
    const times = [gh?.fetchedAt, npm?.fetchedAt, hn?.fetchedAt].filter((x): x is number => !!x)
    return {
      tech, gh, npm, hn, growth, score,
      status: techStatus({ createdAt: gh?.data?.created_at ?? null, stars, npmPct: growth?.pct ?? null }),
      firstSeen: firstSeen[tech.id] ?? null, starGrowth,
      stale: [gh, npm, hn].some((r) => r?.state === 'stale'),
      updatedAt: times.length ? Math.min(...times) : null,
    }
  }), [buckets, snaps, firstSeen])

  // Transparent discovery rules -> alerts (R1 search, R2 npm surge, R3 star jump)
  useEffect(() => {
    if (loading) return
    const found: Alert[] = []
    if (search?.data) found.push(...newRepoAlerts(search.data))
    for (const it of items) {
      const a = npmSurgeAlert(it.tech.id, it.tech.name, it.growth)
      if (a) found.push(a)
      const s = starJumpAlert(it.tech.id, it.tech.name, snaps[it.tech.id] ?? [], it.gh?.data?.stargazers_count ?? null)
      if (s) found.push(s)
    }
    setAlertState((st) => {
      const have = new Set(st.alerts.map((a) => a.id))
      const add = found.filter((a) => !have.has(a.id))
      if (!add.length) return st
      return { ...st, alerts: [...add, ...st.alerts].slice(0, 40) }
    })
  }, [loading, items, search, snaps, setAlertState])

  const dismiss = (id: string) => setAlertState((s) => ({ ...s, dismissed: [...new Set([...s.dismissed, id])] }))
  const toggleBookmark = (id: string) => setAlertState((s) => ({ ...s, bookmarked: s.bookmarked.includes(id) ? s.bookmarked.filter((x) => x !== id) : [...s.bookmarked, id] }))

  const times = items.map((i) => i.updatedAt).filter((x): x is number => !!x)
  return {
    items, search, loading, progress, budget, refresh: () => load(true), load,
    alerts: alertState.alerts.filter((a) => !alertState.dismissed.includes(a.id)), alertState, dismiss, toggleBookmark,
    lastUpdated: times.length ? Math.max(...times) : null,
    githubBlocked: !budgetAllows(budget),
  }
}
