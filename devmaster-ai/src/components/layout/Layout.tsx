import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, ChevronDown, LogOut, Menu, Moon, RotateCcw, Search, Settings, Sun, X, Award, Play } from 'lucide-react'
import { NAV, SECTIONS, sectionForPath } from '../../data/nav'
import { LANGS } from '../../lib/i18n'
import { ALL_TOPICS } from '../../data/roadmap'
import { useApp } from '../../lib/AppState'
import { Spinner } from '../common/ui'
import { readLS, useLocalStorage } from '../../hooks/useLocalStorage'
import { useResumeTarget } from '../../features/learning/useResume'
import type { AlertState } from '../../features/radar/useRadar'

// Multi-page sections can be collapsed. Only the Learn section starts open; the section holding the current page is always open.
// (Key navOpen2: the older navOpen key stored the previous group names and is no longer used.)
const DEFAULT_OPEN = ['learn']
const navItem = (path: string) => NAV.find((n) => n.path === path)!

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const resume = useResumeTarget()
  const { lang } = useApp()
  const [open, setOpen] = useLocalStorage<string[]>('navOpen2', DEFAULT_OPEN)
  const activeSection = sectionForPath(pathname)?.id
  const toggle = (g: string) => setOpen((o) => (o.includes(g) ? o.filter((x) => x !== g) : [...o, g]))
  const linkCls = ({ isActive }: { isActive: boolean }) => `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition ${isActive ? 'grad-bg font-semibold text-white' : 'text-muted hover:bg-panel2 hover:text-fg'}`
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-5 pt-5">
        <span className="grad-bg grid h-9 w-9 place-items-center rounded-xl text-sm font-black text-white">D</span>
        <div className="leading-tight">
          <div className="font-extrabold tracking-tight">DEVMASTER <span className="grad-text">AI</span></div>
          <div className="text-[10px] text-muted">All-Rounder Developer Academy</div>
        </div>
      </div>
      <div className="px-3 pb-3 pt-4">
        <Link to={`/learn/${resume.target.id}`} onClick={onNavigate} className="grad-bg flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold text-white shadow-md transition hover:opacity-90"><Play size={15} />{resume.label}</Link>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-6" aria-label="Main navigation">
        {SECTIONS.map((s) => {
          // A section with exactly one page and nothing planned is a plain link.
          if (s.paths.length === 1 && !s.planned) {
            return (
              <NavLink key={s.id} to={s.paths[0]} end={s.paths[0] === '/'} onClick={onNavigate} className={linkCls}>
                <s.icon size={16} /><span className="truncate">{s.label}</span>
              </NavLink>
            )
          }
          // Planned-only section: visible so the roadmap is honest, but not a link and has no page.
          if (s.paths.length === 0) {
            return (
              <div key={s.id} aria-disabled="true" title={`${s.planned?.join(', ')} - planned, not built yet`} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-muted/60">
                <s.icon size={16} /><span className="truncate">{s.label}</span>
                <span className="ml-auto rounded-full bg-panel2 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide">{lang === 'hi' ? 'Jald aayega' : 'Planned'}</span>
              </div>
            )
          }
          const isOpen = open.includes(s.id) || s.id === activeSection
          return (
            <div key={s.id}>
              <button onClick={() => toggle(s.id)} aria-expanded={isOpen}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm hover:bg-panel2 hover:text-fg ${s.id === activeSection ? 'font-semibold text-fg' : 'text-muted'}`}>
                <s.icon size={16} /><span className="truncate">{s.label}</span>
                <ChevronDown size={13} className={`ml-auto transition ${isOpen ? '' : '-rotate-90'}`} />
              </button>
              {isOpen && (
                <div className="ml-4 space-y-0.5 border-l border-line pl-2">
                  {s.paths.map((p) => (
                    <NavLink key={p} to={p} end={p === '/'} onClick={onNavigate} className={linkCls}><span className="truncate">{s.itemLabels?.[p] ?? navItem(p).label}</span></NavLink>
                  ))}
                  {s.planned?.map((t) => (
                    <div key={t} aria-disabled="true" className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-muted/60">{t}<span className="ml-auto rounded-full bg-panel2 px-1.5 py-0.5 text-[9px] font-bold uppercase">Planned</span></div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </div>
  )
}

// True below Tailwind's `sm` breakpoint. Used only to pick a placeholder that fits the narrow header search box.
function useNarrow() {
  const query = '(max-width: 639px)'
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia?.(query).matches)
  useEffect(() => {
    const m = window.matchMedia?.(query)
    if (!m) return
    const on = () => setNarrow(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return narrow
}

function SearchBox() {
  const narrow = useNarrow()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return []
    const pages = NAV.filter((n) => (n.label + n.desc).toLowerCase().includes(s)).map((n) => ({ key: n.path, label: n.label, hint: 'Page', to: n.path }))
    const topics = ALL_TOPICS.filter((t) => (t.name + t.category).toLowerCase().includes(s)).slice(0, 5)
      .map((t) => ({ key: t.id, label: t.name, hint: t.category, to: '/roadmap' }))
    return [...pages, ...topics].slice(0, 8)
  }, [q])
  return (
    <div className="relative min-w-0 w-full max-w-md">
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
      <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)} placeholder={narrow ? 'Search' : 'Search pages and topics…'} aria-label="Search pages and topics"
        className="w-full min-w-0 rounded-xl border border-line bg-panel py-2 pl-9 pr-2 text-sm outline-none focus:border-brand" />
      {open && q.trim() && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1 overflow-hidden rounded-xl border border-line bg-panel shadow-xl">
          {results.length === 0 && <div className="px-3 py-3 text-sm text-muted">No results for “{q}”</div>}
          {results.map((r) => (
            <button key={r.key} onMouseDown={() => { navigate(r.to); setQ('') }}
              className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-panel2">
              <span>{r.label}</span><span className="text-xs text-muted">{r.hint}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const SAMPLE_NOTES = [
  { id: 1, text: 'Welcome to DEVMASTER AI Phase 1 MVP' },
  { id: 2, text: 'Try the 3D Tech Visual Lab: How a Website Request Works' },
  { id: 3, text: 'Daily goal: complete 3 lessons today' },
]

function useClickAway(close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close() }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [close])
  return ref
}

function Notifications() {
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(SAMPLE_NOTES.map((n) => n.id))
  const [seen, setSeen] = useState<string[]>(() => readLS<string[]>('radar.seenAlerts', []))
  const [radar, setRadar] = useState<AlertState['alerts']>([])
  const ref = useClickAway(() => setOpen(false))
  const navigate = useNavigate()
  // Radar alerts are produced by the Technology Radar rules and stored locally; read them whenever the bell is used.
  const refreshAlerts = () => { const st = readLS<AlertState>('radar.alerts', { alerts: [], dismissed: [], bookmarked: [] }); setRadar(st.alerts.filter((x) => !st.dismissed.includes(x.id)).slice(0, 5)) }
  useEffect(() => { refreshAlerts(); const t = setInterval(refreshAlerts, 4000); return () => clearInterval(t) }, [])
  const radarUnread = radar.filter((x) => !seen.includes(x.id))
  const total = unread.length + radarUnread.length
  const markAll = () => { setUnread([]); const ids = radar.map((x) => x.id); setSeen(ids); try { localStorage.setItem('dm.radar.seenAlerts', JSON.stringify(ids)) } catch { /* ignore */ } }
  return (
    <div className="relative" ref={ref}>
      <button aria-label="Notifications" onClick={() => { refreshAlerts(); setOpen(!open) }} className="relative rounded-xl border border-line bg-panel p-2 text-muted hover:text-fg">
        <Bell size={17} />
        {total > 0 && <span className="grad-bg absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full text-[10px] font-bold text-white">{total}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-panel p-2 shadow-xl">
          <div className="flex items-center justify-between px-2 py-1 text-xs font-semibold text-muted">
            Notifications <button className="text-brand" onClick={markAll}>Mark all read</button>
          </div>
          {radar.map((n) => (
            <button key={n.id} onClick={() => { setOpen(false); navigate('/radar') }} className={'block w-full rounded-lg px-2 py-2 text-left text-sm ' + (seen.includes(n.id) ? 'text-muted' : 'bg-brand/10')}>
              <span className="text-[10px] font-bold uppercase text-brand">Tech Radar - {n.rule}</span><br />{n.title}
            </button>
          ))}
          {SAMPLE_NOTES.map((n) => (
            <div key={n.id} className={'rounded-lg px-2 py-2 text-sm ' + (unread.includes(n.id) ? 'bg-brand/10' : 'text-muted')}>{n.text}</div>
          ))}
        </div>
      )}
    </div>
  )
}

function ProfileMenu() {
  const { userName, resetAll } = useApp()
  const [open, setOpen] = useState(false)
  const ref = useClickAway(() => setOpen(false))
  const navigate = useNavigate()
  const go = (to: string) => { setOpen(false); navigate(to) }
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-xl border border-line bg-panel py-1 pl-1 pr-2">
        <span className="grad-bg grid h-7 w-7 place-items-center rounded-lg text-xs font-bold text-white">{userName.slice(0, 1).toUpperCase()}</span>
        <span className="hidden max-w-24 truncate text-sm sm:block">{userName}</span><ChevronDown size={14} className="hidden text-muted sm:block" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-52 rounded-xl border border-line bg-panel p-1 shadow-xl">
          <button onClick={() => go('/progress')} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-panel2"><Award size={15} />My progress</button>
          <button onClick={() => go('/settings')} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-panel2"><Settings size={15} />Settings</button>
          <button onClick={() => { if (confirm('Reset all demo data (progress, notes, bookmarks)?')) resetAll() }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-panel2"><RotateCcw size={15} />Reset demo data</button>
          <button onClick={() => go('/')} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted hover:bg-panel2"><LogOut size={15} />Back to dashboard</button>
        </div>
      )}
    </div>
  )
}

export function LangSwitch() {
  const { lang, setLang } = useApp()
  return (
    <div role="group" aria-label="Learning language" title="Language for pages that have both versions. Code, commands and technical terms always stay in English."
      className="flex overflow-hidden rounded-xl border border-line bg-panel text-xs font-semibold">
      {LANGS.map((l) => (
        <button key={l.id} onClick={() => setLang(l.id)} aria-pressed={lang === l.id} aria-label={l.label}
          className={`px-2.5 py-2 transition ${lang === l.id ? 'grad-bg text-white' : 'text-muted hover:text-fg'}`}>
          <span className="sm:hidden">{l.short}</span><span className="hidden sm:inline">{l.label}</span>
        </button>
      ))}
    </div>
  )
}

export default function Layout() {
  const { theme, toggleTheme } = useApp()
  const [drawer, setDrawer] = useState(false)
  const location = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname])
  return (
    <div className="flex h-full">
      <aside className="hidden w-64 shrink-0 border-r border-line bg-panel lg:block"><Sidebar /></aside>
      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/60" onClick={() => setDrawer(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} className="absolute left-0 top-0 h-full w-72 border-r border-line bg-panel">
              <button aria-label="Close menu" onClick={() => setDrawer(false)} className="absolute right-3 top-4 text-muted"><X size={18} /></button>
              <Sidebar onNavigate={() => setDrawer(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b border-line bg-bg/80 px-4 py-3 backdrop-blur">
          <button aria-label="Open menu" className="rounded-xl border border-line bg-panel p-2 lg:hidden" onClick={() => setDrawer(true)}><Menu size={17} /></button>
          <SearchBox />
          <div className="ml-auto flex items-center gap-2">
            <LangSwitch />
            <button aria-label="Toggle theme" onClick={toggleTheme} className="hidden rounded-xl border border-line bg-panel p-2 text-muted hover:text-fg sm:block">
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <Notifications />
            <ProfileMenu />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Suspense fallback={<Spinner label="Loading page…" />}>
              <motion.div key={location.pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>
                <Outlet />
              </motion.div>
          </Suspense>
        </main>
      </div>
    </div>
  )
}
