// Pure, testable rules. Every threshold is exported and shown to the user on the Radar page ("How this is computed").
import type { GhRepo } from './api'

export const RULES = {
  NEW_REPO_DAYS: 365,        // status "New": GitHub repo created within the last 365 days
  RISING_NPM_PCT: 15,        // status "Rising": npm downloads, last 14d vs previous 14d, at least +15%
  POPULAR_STARS: 50_000,     // status "Popular": >= 50,000 GitHub stars (attention, NOT proof of usage)
  DISCOVER_DAYS: 90,         // discovery: repos created in the last 90 days ...
  DISCOVER_MIN_STARS: 2000,  // ... that already have >= 2,000 stars
  SURGE_NPM_PCT: 25,         // alert: npm growth >= +25% ...
  SURGE_MIN_DOWNLOADS: 100_000, // ... and >= 100,000 downloads in the latest window
  STAR_JUMP_PCT: 10,         // alert: stars grew >= 10% since our own oldest snapshot (>= 14 days old)
  STAR_JUMP_MIN_AGE_DAYS: 14,
  MIN_NPM_WINDOW: 7,         // need at least 7 days per window to compute npm growth
}

export const SCORE_WEIGHTS = { activity: 40, npm: 40, hn: 20 }

const DAY = 86400_000
export const daysSince = (iso: string | null | undefined, now = Date.now()) => (iso ? Math.floor((now - new Date(iso).getTime()) / DAY) : null)

export interface NpmGrowth { pct: number; recent: number; prior: number; window: number }

/** Compare the latest window with the window before it. Leading/trailing zero days (npm reporting lag) are ignored. */
export function npmGrowth(daily: number[]): NpmGrowth | null {
  let a = 0, b = daily.length
  while (a < b && daily[a] === 0) a++
  while (b > a && daily[b - 1] === 0) b--
  const d = daily.slice(a, b)
  const window = Math.min(14, Math.floor(d.length / 2))
  if (window < RULES.MIN_NPM_WINDOW) return null
  const recent = d.slice(-window).reduce((s, x) => s + x, 0)
  const prior = d.slice(-2 * window, -window).reduce((s, x) => s + x, 0)
  if (prior === 0) return null
  return { pct: ((recent - prior) / prior) * 100, recent, prior, window }
}

export interface Signals { pushedDays: number | null; npmPct: number | null; hnHits: number | null }
export interface ScorePart { name: string; weight: number; points: number; detail: string }
export interface TrendScore { score: number | null; used: number; parts: ScorePart[] }

const clamp = (n: number) => Math.max(0, Math.min(100, n))

/** Weighted average over the signals that are actually available. Missing signals are not guessed. */
export function trendScore(s: Signals): TrendScore {
  const parts: ScorePart[] = []
  if (s.pushedDays !== null) {
    const p = s.pushedDays <= 7 ? 100 : s.pushedDays <= 30 ? 75 : s.pushedDays <= 90 ? 40 : 10
    parts.push({ name: 'Repository activity', weight: SCORE_WEIGHTS.activity, points: p, detail: `last push ${s.pushedDays} day(s) ago` })
  }
  if (s.npmPct !== null) {
    parts.push({ name: 'npm download growth', weight: SCORE_WEIGHTS.npm, points: clamp(50 + 2 * s.npmPct), detail: `${s.npmPct >= 0 ? '+' : ''}${s.npmPct.toFixed(1)}% (14d vs previous 14d)` })
  }
  if (s.hnHits !== null) {
    parts.push({ name: 'Hacker News discussion', weight: SCORE_WEIGHTS.hn, points: clamp(s.hnHits * 4), detail: `${s.hnHits} stories (>10 pts) in 30 days` })
  }
  const w = parts.reduce((x, p) => x + p.weight, 0)
  if (!w) return { score: null, used: 0, parts }
  return { score: Math.round(parts.reduce((x, p) => x + p.points * p.weight, 0) / w), used: parts.length, parts }
}

export type Status = 'New' | 'Rising' | 'Popular' | 'Stable' | 'No data'

export function techStatus(i: { createdAt: string | null; stars: number | null; npmPct: number | null }, now = Date.now()): Status {
  if (i.createdAt === null && i.stars === null && i.npmPct === null) return 'No data'
  const age = daysSince(i.createdAt, now)
  if (age !== null && age <= RULES.NEW_REPO_DAYS) return 'New'
  if (i.npmPct !== null && i.npmPct >= RULES.RISING_NPM_PCT) return 'Rising'
  if (i.stars !== null && i.stars >= RULES.POPULAR_STARS) return 'Popular'
  return 'Stable'
}

// ---- Alerts ----
export interface Alert {
  id: string; rule: 'R1-new-repo' | 'R2-npm-surge' | 'R3-star-jump'
  title: string; detail: string; why: string; suggestion: string
  techId?: string; url?: string; source: string; createdAt: number
}

export function newRepoAlerts(repos: GhRepo[], now = Date.now()): Alert[] {
  return repos
    .filter((r) => (daysSince(r.created_at, now) ?? 999) <= RULES.DISCOVER_DAYS && r.stargazers_count >= RULES.DISCOVER_MIN_STARS && !r.archived && r.language !== null)
    .map((r) => ({
      id: `R1:${r.full_name}`, rule: 'R1-new-repo' as const, title: r.full_name,
      detail: `Created ${daysSince(r.created_at, now)} days ago, ${r.stargazers_count.toLocaleString()} GitHub stars${r.language ? `, mainly ${r.language}` : ''}. ${r.description ?? ''}`.trim(),
      why: `Rule R1: a repository created in the last ${RULES.DISCOVER_DAYS} days already has at least ${RULES.DISCOVER_MIN_STARS.toLocaleString()} stars, so it is getting unusual attention. Results are NOT vetted: a popular repository is not necessarily a technology worth learning.`,
      suggestion: 'Watch, do not rush. Stars measure attention, not production usage; wait for docs, releases and real adopters before investing time.',
      url: r.html_url, source: 'GitHub Search API', createdAt: now,
    }))
}

export function npmSurgeAlert(techId: string, name: string, g: NpmGrowth | null, now = Date.now()): Alert | null {
  if (!g || g.pct < RULES.SURGE_NPM_PCT || g.recent < RULES.SURGE_MIN_DOWNLOADS) return null
  return {
    id: `R2:${techId}`, rule: 'R2-npm-surge', techId, title: `${name}: npm downloads surging`,
    detail: `${g.recent.toLocaleString()} downloads in the latest ${g.window} days vs ${g.prior.toLocaleString()} in the ${g.window} days before (+${g.pct.toFixed(1)}%).`,
    why: `Rule R2: growth of at least +${RULES.SURGE_NPM_PCT}% with at least ${RULES.SURGE_MIN_DOWNLOADS.toLocaleString()} downloads. Downloads include CI and bots, so treat it as a signal, not proof.`,
    suggestion: `Worth learning if you build in the ${name} ecosystem; otherwise just keep it on your radar.`,
    source: 'npm Downloads API', createdAt: now,
  }
}

export interface Snapshot { date: string; stars: number }

export function starJumpAlert(techId: string, name: string, snaps: Snapshot[], currentStars: number | null, now = Date.now()): Alert | null {
  if (currentStars === null || snaps.length === 0) return null
  const oldest = snaps[0]
  const age = daysSince(oldest.date, now) ?? 0
  if (age < RULES.STAR_JUMP_MIN_AGE_DAYS || oldest.stars <= 0) return null
  const pct = ((currentStars - oldest.stars) / oldest.stars) * 100
  if (pct < RULES.STAR_JUMP_PCT) return null
  return {
    id: `R3:${techId}`, rule: 'R3-star-jump', techId, title: `${name}: GitHub stars jumped`,
    detail: `${oldest.stars.toLocaleString()} -> ${currentStars.toLocaleString()} stars since ${oldest.date} (+${pct.toFixed(1)}%), measured from this browser's own snapshots.`,
    why: `Rule R3: stars grew at least ${RULES.STAR_JUMP_PCT}% over at least ${RULES.STAR_JUMP_MIN_AGE_DAYS} days between two snapshots recorded by this radar.`,
    suggestion: 'Check the release notes and docs; stars show attention only.',
    source: 'GitHub REST API (own snapshots)', createdAt: now,
  }
}

export function addSnapshot(list: Snapshot[], stars: number, now = Date.now()): Snapshot[] {
  const date = new Date(now).toISOString().slice(0, 10)
  if (list.length && list[list.length - 1].date === date) return list.map((s, i) => (i === list.length - 1 ? { date, stars } : s))
  return [...list, { date, stars }].slice(-60)
}
