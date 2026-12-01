// Small localStorage cache with TTL + stale-fallback. Pure logic is exported for tests.
export type DataState = 'live' | 'cached' | 'stale' | 'error'

export interface Res<T> { data: T | null; fetchedAt: number | null; state: DataState; error?: string }

export const TTL = {
  github: 6 * 3600_000,
  search: 6 * 3600_000,
  npm: 12 * 3600_000,
  hn: 2 * 3600_000,
  dev: 6 * 3600_000,
}

// A manual refresh never re-fetches data younger than this (protects rate limits).
export const MIN_FORCE_AGE = 5 * 60_000

const KEY = 'dm.radar.cache.v1'
type Store = Record<string, { at: number; data: unknown }>

export function readStore(storage: Pick<Storage, 'getItem'> = localStorage): Store {
  try { return JSON.parse(storage.getItem(KEY) ?? '{}') as Store } catch { return {} }
}
function writeStore(s: Store) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* quota or blocked: cache is best-effort */ }
}

export function peek<T>(key: string): { at: number; data: T } | null {
  const e = readStore()[key]
  return e ? (e as { at: number; data: T }) : null
}

/**
 * Returns cached data if fresh (unless force). Otherwise runs the fetcher.
 * If the fetcher fails and an older cache exists, returns it flagged as 'stale'.
 */
export async function cached<T>(key: string, ttl: number, fetcher: () => Promise<T>, force = false, now = Date.now()): Promise<Res<T>> {
  const hit = peek<T>(key)
  if (hit && now - hit.at < (force ? MIN_FORCE_AGE : ttl)) return { data: hit.data, fetchedAt: hit.at, state: 'cached' }
  try {
    const data = await fetcher()
    const at = Date.now()
    const s = readStore(); s[key] = { at, data }; writeStore(s)
    return { data, fetchedAt: at, state: 'live' }
  } catch (e) {
    const error = (e as Error).message
    if (hit) return { data: hit.data, fetchedAt: hit.at, state: 'stale', error }
    return { data: null, fetchedAt: null, state: 'error', error }
  }
}

export function clearRadarCache() {
  try { localStorage.removeItem(KEY) } catch { /* ignore */ }
}

export function ago(ms: number | null, now = Date.now()): string {
  if (ms === null) return 'never'
  const m = Math.round((now - ms) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} d ago`
}
