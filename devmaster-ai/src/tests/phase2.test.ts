import { describe, expect, it } from 'vitest'
import { ROADMAP, ALL_TOPICS } from '../data/roadmap'
import { SECTIONS } from '../data/nav'
import { NAV } from '../data/nav'
import { META, PROFESSIONAL_CATEGORIES, TOPIC_LINKS } from '../features/roadmap/meta'
import { after, before, depths, directNext, layout, NODE_H, NODE_W, prereqEdges, relatedEdges, relationTo } from '../features/roadmap/graph'
import { levelOf, levelStats, LEVELS, lanes, techProgress } from '../features/roadmap/paths'
import { modesFor } from '../features/roadmap/modes'
import { FLAT_LESSONS } from '../features/learning/courses'
import { topicById } from '../features/mastery/topics'
import { htmlLessonById } from '../features/html/content'
import { cssLessonById } from '../features/css/content'
import { jsLessonById } from '../features/js/content'

const ids = ROADMAP.map((c) => c.id)

describe('phase 1 follow-up fixes', () => {
  it('no section lists a page under the same name as the section itself', () => {
    for (const s of SECTIONS) for (const p of s.paths) {
      const shown = s.itemLabels?.[p] ?? NAV.find((n) => n.path === p)!.label
      if (s.paths.length > 1) expect(shown, `${s.label} > ${p}`).not.toBe(s.label)
    }
  })
})

describe('roadmap metadata', () => {
  it('every technology has metadata and every metadata key is a real technology', () => {
    expect(Object.keys(META).sort()).toEqual([...ids].sort())
  })
  it('each technology has 3 concrete objectives', () => {
    for (const id of ids) { expect(META[id].objectives.length, id).toBeGreaterThanOrEqual(3); for (const o of META[id].objectives) expect(o.length, id).toBeGreaterThan(15) }
  })
  it('prerequisites and related ids exist, never point at themselves and have no duplicates', () => {
    for (const id of ids) {
      for (const p of [...META[id].prereqs, ...(META[id].related ?? [])]) { expect(ids, `${id} -> ${p}`).toContain(p); expect(p).not.toBe(id) }
      expect(new Set(META[id].prereqs).size).toBe(META[id].prereqs.length)
    }
  })
  it('the prerequisite graph has no cycle and roots start at depth 0', () => {
    const d = depths()
    expect(d).not.toBeNull()
    expect(d!['computer-and-web-fundamentals']).toBe(0)
    for (const e of prereqEdges()) expect(d![e.to], `${e.from} -> ${e.to}`).toBeGreaterThan(d![e.from])
  })
  it('detects a cycle if one is introduced', () => {
    const saved = META.html.prereqs
    META.html.prereqs = ['css'] // css already requires html
    try { expect(depths()).toBeNull(); expect(layout(ids)).toBeNull() } finally { META.html.prereqs = saved }
    expect(depths()).not.toBeNull()
  })
})

describe('relationships', () => {
  it('computes direct and indirect prerequisites and dependents', () => {
    expect(before('laravel')).toEqual(expect.arrayContaining(['php', 'computer-and-web-fundamentals']))
    expect(before('next-js')).toEqual(expect.arrayContaining(['react', 'javascript', 'html', 'css']))
    expect(after('javascript')).toEqual(expect.arrayContaining(['react', 'next-js', 'typescript']))
    expect(directNext('php')).toEqual(['laravel'])
    expect(before('computer-and-web-fundamentals')).toEqual([])
  })
  it('classifies relations to a selection', () => {
    expect(relationTo(null, 'html')).toBe('none')
    expect(relationTo('react', 'react')).toBe('selected')
    expect(relationTo('react', 'javascript')).toBe('before')
    expect(relationTo('react', 'next-js')).toBe('after')
    expect(relationTo('laravel', 'mysql')).toBe('related')
    expect(relationTo('mysql', 'laravel')).toBe('related')
    expect(relationTo('react', 'seo')).toBe('none')
  })
  it('related edges are de-duplicated and not also prerequisites', () => {
    const pre = new Set(prereqEdges().map((e) => `${e.from}|${e.to}`))
    const rel = relatedEdges()
    expect(new Set(rel.map((e) => [e.from, e.to].sort().join('|'))).size).toBe(rel.length)
    for (const e of rel) { expect(pre.has(`${e.from}|${e.to}`) || pre.has(`${e.to}|${e.from}`), `${e.from}-${e.to}`).toBe(false) }
  })
  it('layout places every technology once, left-to-right by depth, without overlap', () => {
    const l = layout(ids)!
    expect(l.nodes.length).toBe(ids.length)
    expect(new Set(l.nodes.map((n) => n.id)).size).toBe(ids.length)
    const d = depths()!
    for (const n of l.nodes) expect(n.col).toBe(d[n.id])
    const boxes = l.nodes.map((n) => ({ x: n.x, y: n.y }))
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j]
      expect(Math.abs(a.x - b.x) >= NODE_W || Math.abs(a.y - b.y) >= NODE_H, `${l.nodes[i].id} overlaps ${l.nodes[j].id}`).toBe(true)
    }
    for (const n of l.nodes) { expect(n.x + NODE_W).toBeLessThanOrEqual(l.width); expect(n.y + NODE_H).toBeLessThanOrEqual(l.height) }
  })
})

describe('four learning levels', () => {
  it('Professional is derived only from Advanced topics in production categories; no data is re-tagged', () => {
    for (const c of ROADMAP) for (const t of c.topics) {
      const lv = levelOf(t, c.id)
      if (lv === 'Professional') { expect(t.difficulty).toBe('Advanced'); expect(PROFESSIONAL_CATEGORIES).toContain(c.id) }
      else expect(lv).toBe(t.difficulty)
    }
    for (const c of PROFESSIONAL_CATEGORIES) expect(ids).toContain(c)
  })
  it('the four levels together hold every topic exactly once, and Professional is not empty', () => {
    const s = levelStats(ROADMAP, [])
    expect(LEVELS.reduce((n, l) => n + s[l].total, 0)).toBe(ALL_TOPICS.length)
    expect(s.Professional.total).toBeGreaterThan(0)
    for (const c of ROADMAP) expect(lanes(c).reduce((n, x) => n + x.topics.length, 0)).toBe(c.topics.length)
  })
})

describe('completion honesty', () => {
  it('a planned topic never counts as completed, even if its id is stored as completed', () => {
    const planned = ALL_TOPICS.filter((t) => t.status === 'planned').map((t) => t.id)
    const s = levelStats(ROADMAP, planned)
    for (const l of LEVELS) expect(s[l].completed).toBe(0)
    for (const c of ROADMAP) expect(['none', 'planned']).toContain(techProgress(c, planned).state)
  })
  it('a technology is "done" only when it has available lessons and all are completed', () => {
    for (const c of ROADMAP) {
      const av = c.topics.filter((t) => t.status === 'available')
      expect(techProgress(c, av.map((t) => t.id)).state).toBe(av.length ? 'done' : 'planned')
      expect(techProgress(c, []).state).toBe(av.length ? 'none' : 'planned')
    }
  })
})

describe('Theory / 3D Working / Practical Live links are real', () => {
  it('every linked topic exists, is available, and points at real lesson / interview-topic data', () => {
    for (const [name, link] of Object.entries(TOPIC_LINKS)) {
      const t = ALL_TOPICS.find((x) => x.name === name)
      expect(t, name).toBeDefined()
      expect(t!.status, name).toBe('available')
      if (link.lesson) expect(FLAT_LESSONS.some((l) => l.id === link.lesson), `${name} lesson`).toBe(true)
      if (link.mastery) expect(topicById(link.mastery), `${name} mastery`).toBeDefined()
      if (link.html) expect(htmlLessonById(link.html), `${name} html`).toBeDefined()
      if (link.css) for (const id of link.css) expect(cssLessonById(id), `${name} css ${id}`).toBeDefined()
      if (link.js) for (const id of link.js) expect(jsLessonById(id), `${name} js ${id}`).toBeDefined()
      if (link.verified) expect(link.html || link.css || link.js, `${name}: only task-verified lessons may hide the manual button`).toBeDefined()
      expect(link.lesson || link.mastery || link.html || link.css || link.js).toBeTruthy()
    }
  })
  it('modes are derived from data: counts match the lesson, and unlinked topics report nothing', () => {
    const m = modesFor('How the Internet Works')
    const lesson = FLAT_LESSONS.find((l) => l.id === 'lsn-internet')!
    expect(m.lesson?.modes.theory).toBe(`${lesson.steps.length} steps`)
    expect(m.lesson?.modes.threeD).toBe(`${lesson.scene.nodes.length} clickable components`)
    const run = lesson.commands.filter((c) => c.run && !c.destructive).length
    expect(m.lesson?.modes.practical).toBe(`${run} runnable in browser, ${lesson.commands.length - run} copy-only`)
    expect(modesFor('Client-Server Model')).toEqual({})
    expect(modesFor('Forms & Validation').html?.verified).toBe(true)
    expect(modesFor('does not exist')).toEqual({})
  })
  it('related-but-not-exact links are flagged loose', () => {
    expect(modesFor('Variables, Functions & Arrays').loose).toBe(true)
    expect(modesFor('Async JavaScript & Fetch').loose).toBeUndefined()
  })
})
