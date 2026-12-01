import { describe, expect, it } from 'vitest'
import { NAV, SECTIONS, isActivePath, sectionForPath } from '../data/nav'
import { ROADMAP, ALL_TOPICS } from '../data/roadmap'
import { DEFAULT_LANG, LANGS, normalizeLang, pick } from '../lib/i18n'
import { filterRoadmap, lanes, levelOf, levelStats, LEVELS, NO_FILTERS, recommendNext, statsFor } from '../features/roadmap/paths'

describe('global language', () => {
  it('offers exactly English and Hinglish and defaults to English', () => {
    expect(LANGS.map((l) => l.id)).toEqual(['en', 'hi'])
    expect(DEFAULT_LANG).toBe('en')
  })
  it('rejects corrupted stored values instead of crashing', () => {
    for (const bad of [null, undefined, '', 'fr', 5, {}, 'HI']) expect(normalizeLang(bad)).toBe('en')
    expect(normalizeLang('hi')).toBe('hi')
    expect(normalizeLang('en')).toBe('en')
  })
  it('picks the matching text', () => { expect(pick('hi', { en: 'a', hi: 'b' })).toBe('b'); expect(pick('en', { en: 'a', hi: 'b' })).toBe('a') })
})

describe('sidebar sections', () => {
  it('has the 16 requested main sections in order', () => {
    expect(SECTIONS.map((s) => s.label)).toEqual(['Dashboard', 'Start Learning', 'Learning Roadmap', 'Technology Radar', 'Design Studio', 'Project Builder', 'Interactive Labs',
      'Interview Academy', 'Cloud & Hosting Academy', 'DevOps', 'SEO Academy', 'AI Academy', 'Resource Hub', 'My Workspace', 'PDF Generator', 'Settings'])
    expect(new Set(SECTIONS.map((s) => s.id)).size).toBe(16)
  })
  it('every existing page is in exactly one section (nothing lost, nothing duplicated)', () => {
    const placed = SECTIONS.flatMap((s) => s.paths)
    expect([...placed].sort()).toEqual(NAV.map((n) => n.path).sort())
    expect(new Set(placed).size).toBe(placed.length)
  })
  it('sections without built pages are planned, and no planned section points at a route', () => {
    const empty = SECTIONS.filter((s) => s.paths.length === 0)
    expect(empty.map((s) => s.label)).toEqual(['Resource Hub', 'PDF Generator'])
    for (const s of empty) expect(s.planned?.length).toBeGreaterThan(0)
  })
  it('keeps every earlier route reachable', () => {
    for (const p of ['/', '/learn', '/roadmap', '/radar', '/build', '/interview-mastery', '/visual-lab', '/coding-lab', '/mysql-lab', '/client-simulator', '/cloud', '/settings', '/progress', '/documentation'])
      expect(sectionForPath(p), p).toBeDefined()
  })
  it('resolves nested routes to their section', () => {
    expect(sectionForPath('/learn/lsn-internet')?.id).toBe('learn')
    expect(sectionForPath('/cloud/hostinger/laravel-vps')?.id).toBe('cloud')
    expect(sectionForPath('/interview-mastery/mock')?.id).toBe('interview')
    expect(sectionForPath('/build/abc')?.id).toBe('builder')
    expect(sectionForPath('/')?.id).toBe('dashboard')
    expect(sectionForPath('/nope')).toBeUndefined()
    expect(isActivePath('/learning', '/learn')).toBe(false)
  })
})

describe('roadmap learning paths', () => {
  it('lanes run Beginner -> Intermediate -> Advanced -> Professional and keep every topic', () => {
    expect(LEVELS).toEqual(['Beginner', 'Intermediate', 'Advanced', 'Professional'])
    for (const c of ROADMAP) {
      const l = lanes(c)
      expect(l.map((x) => x.level)).toEqual(LEVELS)
      expect(l.flatMap((x) => x.topics).length).toBe(c.topics.length)
      for (const x of l) for (const t of x.topics) expect(levelOf(t, c.id)).toBe(x.level)
    }
  })
  it('level stats add up to the full topic list and planned topics never count as completed', () => {
    const allIds = ALL_TOPICS.map((t) => t.id)
    const s = levelStats(ROADMAP, allIds) // pretend everything was ticked
    expect(LEVELS.reduce((n, l) => n + s[l].total, 0)).toBe(ALL_TOPICS.length)
    for (const l of LEVELS) { expect(s[l].completed).toBe(s[l].available); expect(s[l].completed).toBeLessThanOrEqual(s[l].total) }
    expect(levelStats(ROADMAP, [])[ 'Beginner' ].completed).toBe(0)
  })
  it('statsFor counts completion only for available topics', () => {
    const planned = ALL_TOPICS.find((t) => t.status === 'planned')!
    expect(statsFor([planned], [planned.id]).completed).toBe(0)
  })
  it('filters by search, level and status without mutating the data', () => {
    const before = JSON.stringify(ROADMAP)
    expect(filterRoadmap(ROADMAP, NO_FILTERS).length).toBe(ROADMAP.length)
    const react = filterRoadmap(ROADMAP, { ...NO_FILTERS, q: 'react' })
    expect(react.length).toBeGreaterThan(0)
    const adv = filterRoadmap(ROADMAP, { ...NO_FILTERS, level: 'Advanced' })
    for (const c of adv) for (const t of c.topics) expect(t.difficulty).toBe('Advanced')
    const av = filterRoadmap(ROADMAP, { ...NO_FILTERS, status: 'available' })
    for (const c of av) for (const t of c.topics) expect(t.status).toBe('available')
    expect(filterRoadmap(ROADMAP, { ...NO_FILTERS, q: 'zzzz-no-such-thing' })).toEqual([])
    expect(JSON.stringify(ROADMAP)).toBe(before)
  })
  it('a category-title search keeps that category\'s topics', () => {
    const r = filterRoadmap(ROADMAP, { ...NO_FILTERS, q: 'docker' })
    expect(r.some((c) => c.title === 'Docker')).toBe(true)
  })
  it('recommends the easiest available unfinished topic, or nothing', () => {
    const n = recommendNext(ROADMAP, [])
    expect(n).not.toBeNull(); expect(n!.status).toBe('available')
    const availableIds = ALL_TOPICS.filter((t) => t.status === 'available').map((t) => t.id)
    expect(recommendNext(ROADMAP, availableIds)).toBeNull()
    const second = recommendNext(ROADMAP, [n!.id])
    expect(second?.id).not.toBe(n!.id)
  })
})
