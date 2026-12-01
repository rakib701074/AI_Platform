import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Bell, Bookmark, BookmarkCheck, ExternalLink, Radar as RadarIcon, RefreshCw, X } from 'lucide-react'
import { Accordion, Badge, Btn, Card, Modal, PageHeader, ProgressBar } from '../components/common/ui'
import { ago, cached, TTL, type DataState, type Res } from '../features/radar/cache'
import { fetchDev, type DevArticle } from '../features/radar/api'
import { RULES, SCORE_WEIGHTS, type Alert } from '../features/radar/metrics'
import { generateRoadmap } from '../features/radar/roadmap'
import { useRadar, type RadarItem } from '../features/radar/useRadar'
import { topicForRadar } from '../features/mastery/topics'
import { KIND_LABEL, techById, type Kind } from '../features/radar/watchlist'

const stateTone: Record<DataState, 'green' | 'blue' | 'amber' | 'red'> = { live: 'green', cached: 'blue', stale: 'amber', error: 'red' }
const stateText: Record<DataState, string> = { live: 'LIVE', cached: 'CACHED', stale: 'STALE', error: 'UNAVAILABLE' }
const statusTone = { New: 'purple', Rising: 'green', Popular: 'blue', Stable: 'gray', 'No data': 'gray' } as const
const statusWhy: Record<string, string> = {
  New: `GitHub repo created within the last ${RULES.NEW_REPO_DAYS} days`,
  Rising: `npm downloads up at least ${RULES.RISING_NPM_PCT}% (latest 14 days vs previous 14)`,
  Popular: `at least ${RULES.POPULAR_STARS.toLocaleString()} GitHub stars (attention, not proof of usage)`,
  Stable: 'enough data, none of the New/Rising/Popular rules matched',
  'No data': 'no live or cached data yet',
}

export function Source({ r, name }: { r: Res<unknown> | null; name: string }) {
  if (!r) return <span className="text-[10px] text-muted">{name}: loading…</span>
  return (
    <span className="inline-flex items-center gap-1 text-[10px]" title={r.error ? `${name} error: ${r.error}` : undefined}>
      <Badge tone={stateTone[r.state]}>{stateText[r.state]}</Badge><span className="text-muted">{name}{r.fetchedAt ? ` - ${ago(r.fetchedAt)}` : ''}</span>
    </span>
  )
}

const num = (n: number | null | undefined) => (n === null || n === undefined ? 'n/a' : n.toLocaleString())
const fmtDate = (iso?: string | null) => (iso ? iso.slice(0, 10) : 'n/a')

function Metric({ label, value, note }: { label: string; value: string; note?: string }) {
  return <div className="rounded-lg bg-panel2 px-2 py-1.5"><div className="text-[10px] uppercase text-muted">{label}</div><div className="text-sm font-semibold">{value}</div>{note && <div className="text-[10px] text-muted">{note}</div>}</div>
}

function TechCard({ it, onOpen }: { it: RadarItem; onOpen: () => void }) {
  const { tech, gh, hn, npm, growth } = it
  const g = gh?.data
  return (
    <Card className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><h3 className="text-lg font-bold">{tech.name}</h3><p className="text-xs text-muted">{KIND_LABEL[tech.kind]}</p></div>
        <div className="flex flex-wrap items-center gap-1">
          <span title={statusWhy[it.status]}><Badge tone={statusTone[it.status]}>{it.status}</Badge></span>
          <span title={it.score.parts.map((p) => `${p.name}: ${p.points}/100 (${p.detail})`).join('\n') || 'No signals available yet'}>
            <Badge tone="purple">Trend {it.score.score ?? 'n/a'}{it.score.score !== null ? ` (${it.score.used}/3 signals)` : ''}</Badge>
          </span>
          {it.stale && <Badge tone="amber">Stale data</Badge>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Metric label="GitHub stars" value={num(g?.stargazers_count)} note={it.starGrowth ? `${it.starGrowth.pct >= 0 ? '+' : ''}${it.starGrowth.pct.toFixed(1)}% since ${it.starGrowth.from.date}` : 'growth needs 2+ snapshots'} />
        <Metric label="Last push" value={fmtDate(g?.pushed_at)} note={g ? `${g.open_issues_count.toLocaleString()} open issues+PRs` : undefined} />
        <Metric label="Repo created" value={fmtDate(g?.created_at)} note={it.firstSeen ? `first seen here ${it.firstSeen}` : undefined} />
        <Metric label="npm downloads" value={growth ? num(growth.recent) : npm?.data ? 'n/a' : tech.npm ? 'n/a' : 'not an npm tech'} note={growth ? `${growth.pct >= 0 ? '+' : ''}${growth.pct.toFixed(1)}% vs prior ${growth.window}d` : tech.npm ? undefined : undefined} />
        <Metric label="HN stories (30d)" value={num(hn?.data?.count30d)} note=">10 points" />
        <Metric label="Updated" value={it.updatedAt ? ago(it.updatedAt) : 'n/a'} />
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1"><Source r={gh} name="GitHub" />{tech.npm && <Source r={npm} name="npm" />}<Source r={hn} name="Hacker News" /></div>
      <p className="text-[11px] text-muted">Stars show attention, not how many people actually use it.</p>
      <div className="space-y-1 text-sm">
        <p><b>Kyun use karte hain:</b> {tech.why}</p>
        <p className="text-muted">{tech.hinglish}</p>
        <p><b>Real projects mein:</b> {tech.useful}</p>
        <p className="text-[10px] text-muted">Editorial text written by DEVMASTER (not live data){tech.beginner ? ' - marked beginner-friendly (editorial judgement)' : ''}.</p>
      </div>
      <div className="mt-auto flex flex-wrap gap-2">
        <Link to={tech.learn.to} className="grad-bg inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium text-white">Learn Now</Link>
        {topicForRadar(tech.id) && <Link to={`/interview-mastery/${topicForRadar(tech.id)!.id}`} className="inline-flex items-center rounded-lg border border-line px-3 py-2 text-sm hover:border-brand">Interview prep</Link>}
        <Btn variant="ghost" onClick={onOpen}>Details & roadmap</Btn>
        <a href={tech.docs} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-sm hover:border-brand"><ExternalLink size={13} />Docs</a>
      </div>
      <p className="text-[11px] text-muted">Course: {tech.learn.label}{tech.learn.dedicated ? '' : ' (no dedicated course yet)'}</p>
    </Card>
  )
}

function Detail({ it, onClose }: { it: RadarItem | null; onClose: () => void }) {
  const [dev, setDev] = useState<Res<DevArticle[]> | null>(null)
  useEffect(() => {
    if (!it?.tech.devTag) return
    let live = true
    cached(`dev:${it.tech.devTag}`, TTL.dev, () => fetchDev(it.tech.devTag!)).then((r) => { if (live) setDev(r) })
    return () => { live = false; setDev(null) }
  }, [it])
  if (!it) return <Modal open={false} onClose={onClose} title="">{null}</Modal>
  const { tech } = it
  return (
    <Modal open onClose={onClose} title={tech.name} wide>
      <div className="space-y-4 text-sm">
        <div><h4 className="mb-1 font-bold">Trend score breakdown</h4>
          {it.score.parts.length === 0 ? <p className="text-muted">No signals available yet, so no score is shown (nothing is guessed).</p> : (
            <ul className="space-y-1">{it.score.parts.map((p) => <li key={p.name} className="rounded-lg bg-panel2 p-2"><div className="flex justify-between"><span>{p.name} <span className="text-xs text-muted">(weight {p.weight})</span></span><b>{p.points}/100</b></div><div className="text-xs text-muted">{p.detail}</div></li>)}</ul>
          )}
        </div>
        <div><h4 className="mb-1 font-bold">Hacker News discussions <Source r={it.hn} name="HN Algolia" /></h4>
          {it.hn?.data?.top.length ? <ul className="space-y-1">{it.hn.data.top.map((s) => <li key={s.id}><a className="text-brand hover:underline" href={s.url} target="_blank" rel="noreferrer">{s.title}</a> <span className="text-xs text-muted">{s.points} pts, {s.comments} comments</span></li>)}</ul> : <p className="text-muted">No stories above 10 points in the last 30 days for “{tech.hn}”, or data unavailable.</p>}
        </div>
        <div><h4 className="mb-1 font-bold">DEV Community articles {tech.devTag ? <Source r={dev} name="DEV API" /> : null}</h4>
          {!tech.devTag ? <p className="text-muted">No DEV tag configured.</p> : dev?.data?.length ? <ul className="space-y-1">{dev.data.map((a) => <li key={a.id}><a className="text-brand hover:underline" href={a.url} target="_blank" rel="noreferrer">{a.title}</a> <span className="text-xs text-muted">by {a.author}, {a.reactions} reactions</span></li>)}</ul> : <p className="text-muted">{dev ? 'No articles returned.' : 'Loading…'}</p>}
        </div>
        <div><h4 className="mb-1 font-bold">Free learning resources</h4>
          <ul className="list-disc pl-5">{[{ label: `Official docs`, url: tech.docs }, ...tech.resources].map((r) => <li key={r.url}><a className="text-brand hover:underline" href={r.url} target="_blank" rel="noreferrer">{r.label}</a></li>)}</ul></div>
        <div><h4 className="mb-1 font-bold">Learning roadmap <span className="text-xs font-normal text-muted">(template-generated from DEVMASTER courses)</span></h4>
          <ol className="space-y-2">{generateRoadmap(tech).map((s, i) => (
            <li key={i} className="flex gap-2"><span className="grad-bg grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white">{i + 1}</span>
              <div><b>{s.title}</b><p className="text-muted">{s.body}</p>
                {s.to && <Link to={s.to} className="text-xs text-brand">Open in DEVMASTER →</Link>}
                {s.external && <a href={s.external} target="_blank" rel="noreferrer" className="text-xs text-brand">Open link ↗</a>}</div></li>))}</ol></div>
      </div>
    </Modal>
  )
}

function AlertCard({ a, bookmarked, onDismiss, onBookmark, onRoadmap }: { a: Alert; bookmarked: boolean; onDismiss: () => void; onBookmark: () => void; onRoadmap?: () => void }) {
  return (
    <div className="rounded-xl border border-brand/30 bg-brand/5 p-3 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><Badge tone="purple">{a.rule}</Badge><b>{a.title}</b></div>
          <p className="mt-1">{a.detail}</p></div>
        <div className="flex gap-1"><button aria-label="Bookmark alert" onClick={onBookmark} className="rounded p-1 hover:bg-panel2">{bookmarked ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}</button>
          <button aria-label="Dismiss alert" onClick={onDismiss} className="rounded p-1 hover:bg-panel2"><X size={16} /></button></div>
      </div>
      <p className="mt-1 text-xs text-muted"><b>Why it matters:</b> {a.why}</p>
      <p className="mt-1 text-xs"><b>Should you learn it?</b> {a.suggestion}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs"><span className="text-muted">Source: {a.source} (LIVE detection)</span>
        {a.url && <a className="text-brand" href={a.url} target="_blank" rel="noreferrer">View repository ↗</a>}
        {onRoadmap && <button className="text-brand" onClick={onRoadmap}>Generate roadmap</button>}</div>
    </div>
  )
}

const KINDS: ('all' | Kind)[] = ['all', 'language', 'framework', 'database', 'ai', 'devops', 'library', 'security']
const SORTS = ['Trend score', 'GitHub stars', 'Recently updated', 'Name'] as const

export default function Radar() {
  const r = useRadar('always')
  const [kind, setKind] = useState<'all' | Kind>('all')
  const [q, setQ] = useState('')
  const [begin, setBegin] = useState(false)
  const [minStars, setMinStars] = useState(0)
  const [sort, setSort] = useState<(typeof SORTS)[number]>('Trend score')
  const [open, setOpen] = useState<RadarItem | null>(null)
  const [rm, setRm] = useState<Alert | null>(null)

  const list = useMemo(() => {
    const f = r.items.filter((i) => (kind === 'all' || i.tech.kind === kind) && (!begin || i.tech.beginner) && (i.gh?.data?.stargazers_count ?? 0) >= minStars && i.tech.name.toLowerCase().includes(q.toLowerCase()))
    const key = (i: RadarItem) => sort === 'Trend score' ? (i.score.score ?? -1) : sort === 'GitHub stars' ? (i.gh?.data?.stargazers_count ?? -1) : sort === 'Recently updated' ? (i.gh?.data ? new Date(i.gh.data.pushed_at).getTime() : -1) : 0
    return [...f].sort((a, b) => sort === 'Name' ? a.tech.name.localeCompare(b.tech.name) : key(b) - key(a))
  }, [r.items, kind, q, begin, minStars, sort])

  const resetAt = r.budget.reset ? new Date(r.budget.reset).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null
  const rmTech = rm?.techId ? techById(rm.techId) : null
  const rmItem = rm?.techId ? r.items.find((i) => i.tech.id === rm.techId) ?? null : null

  return (
    <>
      <PageHeader title="Technology Radar" icon={RadarIcon} subtitle="Live signals from public APIs. Every number shows its source and age."
        actions={<Btn onClick={r.refresh} disabled={r.loading}><RefreshCw size={15} className={r.loading ? 'animate-spin' : ''} />{r.loading ? `Loading ${r.progress.done}/${r.progress.total}` : 'Refresh'}</Btn>} />
      {r.loading && <ProgressBar value={(r.progress.done / Math.max(1, r.progress.total)) * 100} className="mb-3" />}

      <Card className="mb-4 space-y-2 text-sm">
        <div className="flex flex-wrap items-center gap-2"><b>Data status:</b>
          <Badge tone="green">LIVE = fetched just now</Badge><Badge tone="blue">CACHED = fresh saved copy</Badge><Badge tone="amber">STALE = refresh failed, old copy</Badge><Badge tone="gray">PLANNED = not built yet</Badge></div>
        <p className="text-muted">Last updated: {r.lastUpdated ? `${new Date(r.lastUpdated).toLocaleString()} (${ago(r.lastUpdated)})` : 'no data yet'}. GitHub API calls left this hour: {r.budget.remaining ?? 'unknown'}{r.budget.limit ? `/${r.budget.limit}` : ''}{resetAt ? ` (resets ${resetAt})` : ''}.
          {r.githubBlocked && <span className="ml-1 text-amber-500">GitHub budget is nearly used up, so cached data is shown until it resets.</span>}</p>
        <p className="text-xs text-muted">Sources: GitHub REST API (stars, activity, created date), npm Downloads API, Hacker News Algolia API, DEV Community API. No API keys. Manual refresh never re-fetches data younger than 5 minutes.</p>
      </Card>

      <Card className="mb-4 space-y-3">
        <div className="flex items-center gap-2"><Bell size={16} /><h2 className="font-bold">New technology alerts</h2><Badge tone="purple">{r.alerts.length}</Badge></div>
        {r.alerts.length === 0 ? <p className="text-sm text-muted">No alert right now. Alerts appear only when a transparent rule fires (see “How this is computed”). Nothing is invented.</p> : (
          <div className="grid gap-3 lg:grid-cols-2">{r.alerts.slice(0, 8).map((a) => <AlertCard key={a.id} a={a} bookmarked={r.alertState.bookmarked.includes(a.id)} onDismiss={() => r.dismiss(a.id)} onBookmark={() => r.toggleBookmark(a.id)} onRoadmap={() => setRm(a)} />)}</div>
        )}
        {r.search && <p className="text-[11px] text-muted">Discovery search (R1): <Source r={r.search} name="GitHub Search" /></p>}
      </Card>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search technology…" aria-label="Search technology" className="rounded-lg border border-line bg-panel px-3 py-2 text-sm outline-none focus:border-brand" />
        <select value={kind} onChange={(e) => setKind(e.target.value as 'all' | Kind)} aria-label="Category" className="rounded-lg border border-line bg-panel px-3 py-2 text-sm">
          {KINDS.map((k) => <option key={k} value={k}>{k === 'all' ? 'All categories' : KIND_LABEL[k]}</option>)}</select>
        <Btn variant={kind === 'language' ? 'primary' : 'ghost'} onClick={() => setKind(kind === 'language' ? 'all' : 'language')}>Languages</Btn>
        <Btn variant={kind === 'framework' ? 'primary' : 'ghost'} onClick={() => setKind(kind === 'framework' ? 'all' : 'framework')}>Frameworks</Btn>
        <select value={minStars} onChange={(e) => setMinStars(+e.target.value)} aria-label="Minimum GitHub stars" className="rounded-lg border border-line bg-panel px-3 py-2 text-sm">
          <option value={0}>Any GitHub stars</option><option value={10000}>10k+ stars</option><option value={50000}>50k+ stars</option><option value={100000}>100k+ stars</option></select>
        <select value={sort} onChange={(e) => setSort(e.target.value as (typeof SORTS)[number])} aria-label="Sort" className="rounded-lg border border-line bg-panel px-3 py-2 text-sm">{SORTS.map((s) => <option key={s}>{s}</option>)}</select>
        <label className="flex items-center gap-1 text-sm"><input type="checkbox" className="accent-brand" checked={begin} onChange={(e) => setBegin(e.target.checked)} />Beginner-friendly</label>
        <span className="text-xs text-muted">{list.length} of {r.items.length} technologies</span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {list.map((i) => <TechCard key={i.tech.id} it={i} onOpen={() => setOpen(i)} />)}
        {list.length === 0 && <p className="text-muted">No technology matches these filters.</p>}
      </div>

      <div className="mt-6 space-y-3">
        <Accordion title="Annual adoption: Stack Overflow Developer Survey (separate from live activity)" right={<Badge tone="gray">PLANNED</Badge>}>
          <p className="text-sm">The Stack Overflow Developer Survey is published once a year as downloadable data, not a live API. To avoid showing numbers from memory, this app does <b>not</b> display any survey percentages yet. A later phase can import the official dataset and show it here, clearly labelled with the survey year.</p>
          <a className="mt-2 inline-flex items-center gap-1 text-sm text-brand" href="https://survey.stackoverflow.co/" target="_blank" rel="noreferrer"><ExternalLink size={13} />Open the official survey results</a>
        </Accordion>
        <Accordion title="How this is computed (rules and thresholds)">
          <div className="space-y-2 text-sm">
            <p><b>Trend score (0-100)</b> = weighted average of only the signals available: repository activity (weight {SCORE_WEIGHTS.activity}), npm download growth (weight {SCORE_WEIGHTS.npm}), Hacker News stories in 30 days (weight {SCORE_WEIGHTS.hn}). Missing signals are skipped, never guessed. It is a DEVMASTER heuristic, not an industry ranking.</p>
            <ul className="list-disc space-y-1 pl-5">
              <li><b>New</b>: {statusWhy.New}.</li><li><b>Rising</b>: {statusWhy.Rising}.</li><li><b>Popular</b>: {statusWhy.Popular}.</li><li><b>Stable</b>: {statusWhy.Stable}.</li>
              <li><b>R1 alert</b>: repo created in last {RULES.DISCOVER_DAYS} days with at least {RULES.DISCOVER_MIN_STARS.toLocaleString()} stars (GitHub search).</li>
              <li><b>R2 alert</b>: npm growth at least +{RULES.SURGE_NPM_PCT}% and at least {RULES.SURGE_MIN_DOWNLOADS.toLocaleString()} downloads.</li>
              <li><b>R3 alert</b>: stars up at least {RULES.STAR_JUMP_PCT}% between this browser's own snapshots at least {RULES.STAR_JUMP_MIN_AGE_DAYS} days apart.</li>
            </ul>
            <p className="text-muted">Caching: GitHub 6 h, npm 12 h, Hacker News 2 h, DEV 6 h (localStorage). When a request fails the old copy is shown with a STALE badge. The watchlist itself and the explanations are curated by DEVMASTER.</p>
          </div>
        </Accordion>
      </div>
      <Detail it={open} onClose={() => setOpen(null)} />
      <Modal open={!!rm} onClose={() => setRm(null)} title={rm ? `Roadmap: ${rm.title}` : ''}>
        {rm && (rmTech ? <ol className="space-y-2 text-sm">{generateRoadmap(rmTech).map((s, i) => <li key={i}><b>{i + 1}. {s.title}</b><p className="text-muted">{s.body}</p></li>)}</ol>
          : <div className="space-y-2 text-sm"><p className="flex gap-2 text-amber-500"><AlertTriangle size={16} className="shrink-0" />“{rm.title}” is not in the curated watchlist, so there is no matching DEVMASTER course. Suggested path:</p>
            <ol className="list-decimal space-y-1 pl-5"><li>Read the repository README{rm.url ? <> (<a className="text-brand" href={rm.url} target="_blank" rel="noreferrer">open</a>)</> : null}.</li><li>Check releases, open issues and who maintains it.</li><li>Try the quick-start in a throwaway project.</li><li>Decide after two weeks; bookmark the alert to return later.</li></ol></div>)}
        {rmItem && null}
      </Modal>
    </>
  )
}
