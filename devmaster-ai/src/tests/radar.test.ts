import { beforeEach, describe, expect, it, vi } from 'vitest'
import { addSnapshot, newRepoAlerts, npmGrowth, npmSurgeAlert, RULES, starJumpAlert, techStatus, trendScore } from '../features/radar/metrics'
import { budgetAllows, RESERVE } from '../features/radar/api'
import { cached, MIN_FORCE_AGE } from '../features/radar/cache'
import { WATCHLIST } from '../features/radar/watchlist'
import { generateRoadmap } from '../features/radar/roadmap'

const DAY = 86400_000
const NOW = new Date('2026-11-14T00:00:00Z').getTime()

function fakeStorage() {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }
}

describe('npmGrowth', () => {
  it('compares the latest window with the one before it', () => {
    const daily = [...Array(14).fill(100), ...Array(14).fill(130)]
    const g = npmGrowth(daily)!
    expect(g.window).toBe(14)
    expect(g.pct).toBeCloseTo(30)
    expect(g.recent).toBe(1820)
    expect(g.prior).toBe(1400)
  })
  it('ignores leading and trailing zero days (npm reporting lag)', () => {
    const daily = [0, 0, ...Array(14).fill(100), ...Array(14).fill(110), 0]
    expect(npmGrowth(daily)!.pct).toBeCloseTo(10)
  })
  it('returns null when there is too little data instead of guessing', () => {
    expect(npmGrowth([1, 2, 3])).toBeNull()
    expect(npmGrowth(Array(10).fill(0))).toBeNull()
  })
})

describe('trendScore', () => {
  it('is a weighted average of only the available signals', () => {
    const s = trendScore({ pushedDays: 2, npmPct: null, hnHits: null })
    expect(s.score).toBe(100)
    expect(s.used).toBe(1)
    const both = trendScore({ pushedDays: 2, npmPct: 0, hnHits: 5 })
    expect(both.used).toBe(3)
    expect(both.score).toBe(Math.round((100 * 40 + 50 * 40 + 20 * 20) / 100))
  })
  it('returns null (no invented number) when no signal exists', () => {
    expect(trendScore({ pushedDays: null, npmPct: null, hnHits: null }).score).toBeNull()
  })
  it('stays within 0..100', () => {
    expect(trendScore({ pushedDays: 1, npmPct: 500, hnHits: 999 }).score).toBeLessThanOrEqual(100)
    expect(trendScore({ pushedDays: 999, npmPct: -500, hnHits: 0 }).score).toBeGreaterThanOrEqual(0)
  })
})

describe('techStatus', () => {
  const iso = (d: number) => new Date(NOW - d * DAY).toISOString()
  it('New beats Rising beats Popular', () => {
    expect(techStatus({ createdAt: iso(100), stars: 90000, npmPct: 50 }, NOW)).toBe('New')
    expect(techStatus({ createdAt: iso(2000), stars: 90000, npmPct: RULES.RISING_NPM_PCT }, NOW)).toBe('Rising')
    expect(techStatus({ createdAt: iso(2000), stars: RULES.POPULAR_STARS, npmPct: 1 }, NOW)).toBe('Popular')
    expect(techStatus({ createdAt: iso(2000), stars: 100, npmPct: 1 }, NOW)).toBe('Stable')
  })
  it('says No data instead of guessing', () => {
    expect(techStatus({ createdAt: null, stars: null, npmPct: null }, NOW)).toBe('No data')
  })
})

describe('alerts (transparent rules)', () => {
  const repo = (over: object) => ({ full_name: 'a/b', description: 'd', stargazers_count: 5000, forks_count: 1, open_issues_count: 1, pushed_at: new Date(NOW).toISOString(), created_at: new Date(NOW - 30 * DAY).toISOString(), language: 'Rust', archived: false, html_url: 'https://github.com/a/b', ...over })
  it('R1 requires recent creation, enough stars, a language and not archived', () => {
    expect(newRepoAlerts([repo({})], NOW)).toHaveLength(1)
    expect(newRepoAlerts([repo({ stargazers_count: 100 })], NOW)).toHaveLength(0)
    expect(newRepoAlerts([repo({ created_at: new Date(NOW - 400 * DAY).toISOString() })], NOW)).toHaveLength(0)
    expect(newRepoAlerts([repo({ language: null })], NOW)).toHaveLength(0)
    expect(newRepoAlerts([repo({ archived: true })], NOW)).toHaveLength(0)
  })
  it('R2 needs both growth and volume thresholds', () => {
    expect(npmSurgeAlert('x', 'X', { pct: 30, recent: 200_000, prior: 150_000, window: 14 }, NOW)).not.toBeNull()
    expect(npmSurgeAlert('x', 'X', { pct: 30, recent: 5_000, prior: 4_000, window: 14 }, NOW)).toBeNull()
    expect(npmSurgeAlert('x', 'X', { pct: 5, recent: 900_000, prior: 850_000, window: 14 }, NOW)).toBeNull()
    expect(npmSurgeAlert('x', 'X', null, NOW)).toBeNull()
  })
  it('R3 only fires with an old-enough own snapshot and enough growth', () => {
    const old = [{ date: new Date(NOW - 20 * DAY).toISOString().slice(0, 10), stars: 1000 }]
    expect(starJumpAlert('x', 'X', old, 1200, NOW)).not.toBeNull()
    expect(starJumpAlert('x', 'X', old, 1050, NOW)).toBeNull()
    expect(starJumpAlert('x', 'X', [{ date: new Date(NOW - 2 * DAY).toISOString().slice(0, 10), stars: 1000 }], 2000, NOW)).toBeNull()
    expect(starJumpAlert('x', 'X', [], 2000, NOW)).toBeNull()
  })
  it('keeps one snapshot per day', () => {
    const a = addSnapshot([], 10, NOW)
    const b = addSnapshot(a, 12, NOW)
    expect(b).toHaveLength(1)
    expect(b[0].stars).toBe(12)
    expect(addSnapshot(b, 13, NOW + DAY)).toHaveLength(2)
  })
})

describe('GitHub rate-limit budget', () => {
  it('blocks when the budget is nearly used and the window has not reset', () => {
    expect(budgetAllows({ remaining: RESERVE, limit: 60, reset: NOW + 1000 }, NOW)).toBe(false)
    expect(budgetAllows({ remaining: RESERVE + 1, limit: 60, reset: NOW + 1000 }, NOW)).toBe(true)
    expect(budgetAllows({ remaining: 0, limit: 60, reset: NOW - 1 }, NOW)).toBe(true)
    expect(budgetAllows({ remaining: null, limit: null, reset: null }, NOW)).toBe(true)
  })
})

describe('cache with stale fallback', () => {
  beforeEach(() => { vi.stubGlobal('localStorage', fakeStorage()) })
  it('serves fresh cache without calling the API', async () => {
    const f = vi.fn().mockResolvedValue(1)
    await cached('k', 1000, f, false, Date.now())
    const r = await cached('k', 60_000, f, false, Date.now())
    expect(r.state).toBe('cached')
    expect(f).toHaveBeenCalledTimes(1)
  })
  it('refetches when expired and marks it live', async () => {
    const f = vi.fn().mockResolvedValueOnce(1).mockResolvedValueOnce(2)
    await cached('k', 1000, f, false, Date.now())
    const r = await cached('k', 1000, f, false, Date.now() + 5000)
    expect(r.state).toBe('live')
    expect(r.data).toBe(2)
  })
  it('falls back to the old copy flagged STALE when the API fails', async () => {
    await cached('k', 1000, async () => 'old', false, Date.now())
    const r = await cached('k', 1000, async () => { throw new Error('HTTP 503') }, false, Date.now() + 5000)
    expect(r.state).toBe('stale')
    expect(r.data).toBe('old')
    expect(r.error).toMatch(/503/)
  })
  it('reports an error (no fake data) when the API fails and nothing is cached', async () => {
    const r = await cached('none', 1000, async () => { throw new Error('offline') })
    expect(r.state).toBe('error')
    expect(r.data).toBeNull()
  })
  it('manual refresh does not re-fetch data younger than the minimum age', async () => {
    const f = vi.fn().mockResolvedValue(1)
    await cached('k', 1000, f)
    const r = await cached('k', 1000, f, true, Date.now() + MIN_FORCE_AGE - 1000)
    expect(r.state).toBe('cached')
    expect(f).toHaveBeenCalledTimes(1)
  })
})

describe('watchlist integrity', () => {
  it('has unique ids, valid repo identifiers and no embedded popularity numbers', () => {
    expect(new Set(WATCHLIST.map((t) => t.id)).size).toBe(WATCHLIST.length)
    WATCHLIST.forEach((t) => {
      if (t.repo) expect(t.repo).toMatch(/^[\w.-]+\/[\w.-]+$/)
      expect(t.docs).toMatch(/^https:\/\//)
      expect(Object.keys(t)).not.toContain('stars')
    })
  })
  it('covers the requested categories and technologies', () => {
    const names = WATCHLIST.map((t) => t.name).join(' ')
    for (const n of ['Python', 'TypeScript', 'PHP', 'Java', 'C#', 'Go', 'Rust', 'Kotlin', 'Swift', 'Dart', 'Ruby', 'Zig', 'Mojo', 'React', 'Next.js', 'Laravel', 'Django', 'FastAPI', 'Node.js', 'NestJS', 'Vue', 'Angular', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'Kubernetes', 'Terraform']) expect(names).toContain(n)
    const kinds = new Set(WATCHLIST.map((t) => t.kind))
    for (const k of ['language', 'framework', 'database', 'ai', 'devops', 'library', 'security']) expect(kinds.has(k as never)).toBe(true)
  })
  it('generates a roadmap that uses existing course routes', () => {
    const r = generateRoadmap(WATCHLIST.find((t) => t.id === 'laravel')!)
    expect(r[0].to).toBe('/learn/lsn-laravel')
    expect(r.some((s) => s.external)).toBe(true)
  })
})
