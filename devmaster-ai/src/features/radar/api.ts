// Thin wrappers over free public APIs. No keys, no secrets, browser-direct (all four send CORS headers).
// GitHub unauthenticated limit: 60 requests/hour (search: 10/min). We track the remaining budget from response
// headers and refuse to spend the last RESERVE requests, falling back to cached data instead.

export interface GhRepo {
  full_name: string; description: string | null; stargazers_count: number; forks_count: number
  open_issues_count: number; pushed_at: string; created_at: string; language: string | null; archived: boolean; html_url: string
}
export interface HnStory { id: string; title: string; points: number; comments: number; url: string; created: string }
export interface HnData { count30d: number; top: HnStory[]; query: string }
export interface DevArticle { id: number; title: string; url: string; author: string; reactions: number; published: string }

export const RESERVE = 5

interface Budget { remaining: number | null; limit: number | null; reset: number | null }
const BUDGET_KEY = 'dm.radar.ghBudget'
export function readBudget(): Budget {
  try { return JSON.parse(localStorage.getItem(BUDGET_KEY) ?? 'null') ?? { remaining: null, limit: null, reset: null } } catch { return { remaining: null, limit: null, reset: null } }
}
function saveBudget(res: Response) {
  const rem = res.headers.get('x-ratelimit-remaining'), lim = res.headers.get('x-ratelimit-limit'), rst = res.headers.get('x-ratelimit-reset')
  if (rem === null) return
  try { localStorage.setItem(BUDGET_KEY, JSON.stringify({ remaining: +rem, limit: lim ? +lim : null, reset: rst ? +rst * 1000 : null })) } catch { /* ignore */ }
}

export class RateLimited extends Error {}

export function budgetAllows(b: Budget, now = Date.now()): boolean {
  if (b.remaining === null || b.reset === null) return true
  if (now > b.reset) return true               // window has reset
  return b.remaining > RESERVE
}

async function gh<T>(path: string): Promise<T> {
  if (!budgetAllows(readBudget())) throw new RateLimited('GitHub rate-limit budget used up; using cached data until the window resets')
  const res = await fetch(`https://api.github.com${path}`, { headers: { Accept: 'application/vnd.github+json' } })
  saveBudget(res)
  if (res.status === 403 || res.status === 429) {
    try { localStorage.setItem(BUDGET_KEY, JSON.stringify({ ...readBudget(), remaining: 0 })) } catch { /* ignore */ }
    throw new RateLimited(`GitHub rate limit reached (HTTP ${res.status})`)
  }
  if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`)
  return res.json() as Promise<T>
}

export const fetchRepo = (repo: string) => gh<GhRepo>(`/repos/${repo}`)

export async function fetchNewRepos(sinceIso: string, minStars: number): Promise<GhRepo[]> {
  const q = encodeURIComponent(`created:>${sinceIso} stars:>${minStars}`)
  const r = await gh<{ items: GhRepo[] }>(`/search/repositories?q=${q}&sort=stars&order=desc&per_page=10`)
  return r.items
}

export async function fetchNpmDaily(pkg: string): Promise<number[]> {
  const res = await fetch(`https://api.npmjs.org/downloads/range/last-month/${encodeURIComponent(pkg)}`)
  if (!res.ok) throw new Error(`npm HTTP ${res.status}`)
  const j = (await res.json()) as { downloads?: { downloads: number }[] }
  if (!j.downloads) throw new Error('npm: unexpected response')
  return j.downloads.map((d) => d.downloads)
}

export async function fetchHn(query: string, now = Date.now()): Promise<HnData> {
  const since = Math.floor(now / 1000) - 30 * 86400
  const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&numericFilters=${encodeURIComponent(`created_at_i>${since},points>10`)}&hitsPerPage=3`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HN HTTP ${res.status}`)
  const j = (await res.json()) as { nbHits: number; hits: { objectID: string; title: string; points: number; num_comments: number; url: string | null; created_at: string }[] }
  return {
    query, count30d: j.nbHits,
    top: j.hits.map((h) => ({ id: h.objectID, title: h.title, points: h.points, comments: h.num_comments, url: h.url ?? `https://news.ycombinator.com/item?id=${h.objectID}`, created: h.created_at })),
  }
}

export async function fetchDev(tag: string): Promise<DevArticle[]> {
  const res = await fetch(`https://dev.to/api/articles?tag=${encodeURIComponent(tag)}&top=30&per_page=4`)
  if (!res.ok) throw new Error(`DEV HTTP ${res.status}`)
  const j = (await res.json()) as { id: number; title: string; url: string; user: { name: string }; public_reactions_count: number; published_at: string }[]
  return j.map((a) => ({ id: a.id, title: a.title, url: a.url, author: a.user?.name ?? 'unknown', reactions: a.public_reactions_count, published: a.published_at }))
}
