import { Link } from 'react-router-dom'
import { Radar as RadarIcon, RefreshCw } from 'lucide-react'
import { Badge, Btn, Card } from '../common/ui'
import { ago } from '../../features/radar/cache'
import { hasRadarCache, useRadar } from '../../features/radar/useRadar'

const tone = { New: 'purple', Rising: 'green', Popular: 'blue', Stable: 'gray', 'No data': 'gray' } as const

// Dashboard section. Background refresh only runs if the user already loaded the radar before
// (and then only for data older than its cache TTL), so the dashboard never burns the API budget by itself.
export default function RadarCard() {
  const r = useRadar('ifCached')
  const cachedBefore = hasRadarCache()
  const featured = [...r.items].filter((i) => i.status === 'New' || i.status === 'Rising').concat(
    [...r.items].filter((i) => i.status !== 'New' && i.status !== 'Rising' && i.gh?.data).sort((a, b) => new Date(b.gh!.data!.pushed_at).getTime() - new Date(a.gh!.data!.pushed_at).getTime()),
  ).slice(0, 4)

  return (
    <Card className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-bold"><RadarIcon size={18} />What's New in Tech?</h3>
        {r.alerts.length > 0 && <Badge tone="purple">{r.alerts.length} new alert{r.alerts.length > 1 ? 's' : ''}</Badge>}
      </div>
      {!cachedBefore && r.items.every((i) => !i.gh) ? (
        <div className="space-y-2 text-sm"><p className="text-muted">No radar data yet. Loading it calls free public APIs (GitHub, npm, Hacker News) from your browser.</p>
          <Link to="/radar" className="grad-bg inline-flex rounded-lg px-3 py-2 font-medium text-white">Open Technology Radar</Link></div>
      ) : (
        <>
          <ul className="space-y-2 text-sm">{featured.map((i) => (
            <li key={i.tech.id} className="flex items-center justify-between gap-2 rounded-lg bg-panel2 px-3 py-2">
              <span className="min-w-0 truncate font-medium">{i.tech.name}</span>
              <span className="flex shrink-0 items-center gap-1"><Badge tone={tone[i.status]}>{i.status}</Badge>
                <Badge tone={i.gh?.state === 'live' ? 'green' : i.gh?.state === 'stale' ? 'amber' : 'blue'}>{i.gh?.state === 'live' ? 'LIVE' : i.gh?.state === 'stale' ? 'STALE' : 'CACHED'}</Badge></span>
            </li>))}</ul>
          <p className="mt-2 text-xs text-muted">Updated {ago(r.lastUpdated)}. Source: GitHub, npm, Hacker News.</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Link to="/radar" className="text-sm text-brand">Open full radar →</Link>
            <Btn variant="ghost" onClick={r.refresh} disabled={r.loading}><RefreshCw size={13} className={r.loading ? 'animate-spin' : ''} />Refresh</Btn>
          </div>
        </>
      )}
    </Card>
  )
}
