import { describe, expect, it } from 'vitest'
import { clampPct, MAX_PCT, MIN_PCT } from '../components/layout/SplitPane'
import { addEntry, MAX_ENTRIES, type PreviewEntry } from '../features/learning/previewBus'
import { FLAT_LESSONS } from '../features/learning/courses'
import { LESSON_TOPIC } from '../features/learning/lessonTopics'
import { topicById, TOPICS } from '../features/mastery/topics'
import { WORKSPACE_TABS } from '../features/learning/LearningWorkspace'

const entry = (id: string, n = 0): PreviewEntry => ({ id, title: id, kind: 'js', ok: true, lines: [String(n)], at: n })

describe('split pane width', () => {
  it('clamps to the allowed range so neither panel can disappear', () => {
    expect(clampPct(5)).toBe(MIN_PCT)
    expect(clampPct(95)).toBe(MAX_PCT)
    expect(clampPct(52.4)).toBe(52)
    expect(clampPct(-10)).toBe(MIN_PCT)
  })
})

describe('preview output bus (real execution results)', () => {
  it('puts the newest result first and keeps one entry per step', () => {
    let l: PreviewEntry[] = []
    l = addEntry(l, entry('a', 1))
    l = addEntry(l, entry('b', 2))
    l = addEntry(l, entry('a', 3))
    expect(l.map((e) => e.id)).toEqual(['a', 'b'])
    expect(l[0].lines).toEqual(['3'])
  })
  it('keeps at most MAX_ENTRIES results', () => {
    let l: PreviewEntry[] = []
    for (let i = 0; i < MAX_ENTRIES + 5; i++) l = addEntry(l, entry('s' + i, i))
    expect(l).toHaveLength(MAX_ENTRIES)
    expect(l[0].id).toBe('s' + (MAX_ENTRIES + 4))
  })
})

describe('workspace structure', () => {
  it('has exactly two tabs: Theory and Live Demo', () => {
    expect([...WORKSPACE_TABS]).toEqual(['Theory', 'Live Demo'])
  })
})

describe('theory steps are wired to preview nodes', () => {
  it('every lesson maps each step to an existing scene node', () => {
    FLAT_LESSONS.forEach((l) => {
      expect(l.stepNodes, l.id).toBeDefined()
      expect(l.stepNodes!.length, l.id).toBe(l.steps.length)
      l.stepNodes!.forEach((n) => { expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThan(l.scene.nodes.length) })
    })
  })
  it('lessons that borrow extra theory point at real interview topics', () => {
    Object.entries(LESSON_TOPIC).forEach(([lessonId, m]) => {
      expect(FLAT_LESSONS.some((l) => l.id === lessonId)).toBe(true)
      expect(topicById(m.topicId)).toBeDefined()
    })
    expect(LESSON_TOPIC['lsn-internet'].loose).toBe(true)
  })
  it('every interview topic can be shown as theory steps from its scene nodes', () => {
    TOPICS.forEach((t) => { expect(t.scene.nodes.length).toBeGreaterThanOrEqual(5); t.scene.nodes.forEach((n) => { expect(n.working.length).toBeGreaterThan(20) }) })
  })
})
