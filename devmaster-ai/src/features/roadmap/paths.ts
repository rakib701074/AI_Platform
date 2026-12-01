import type { RoadmapCategory, Topic } from '../../types'
import { PROFESSIONAL_CATEGORIES } from './meta'

export type Level = 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional'
export const LEVELS: Level[] = ['Beginner', 'Intermediate', 'Advanced', 'Professional']

// Beginner / Intermediate / Advanced come from the topic data. "Professional" = Advanced topics in production-focused
// technologies (see PROFESSIONAL_CATEGORIES). Nothing is re-tagged in the data itself.
export const levelOf = (t: Topic, categoryId: string): Level =>
  t.difficulty === 'Advanced' && PROFESSIONAL_CATEGORIES.includes(categoryId) ? 'Professional' : t.difficulty

export interface Filters { q: string; level: Level | 'All'; status: 'All' | 'available' | 'planned' }
export const NO_FILTERS: Filters = { q: '', level: 'All', status: 'All' }

export interface Stats { total: number; available: number; completed: number }

// "Completed" means the learner marked an AVAILABLE topic complete. Planned topics can never count as completed.
export function statsFor(topics: Topic[], completed: string[]): Stats {
  const available = topics.filter((t) => t.status === 'available')
  return { total: topics.length, available: available.length, completed: available.filter((t) => completed.includes(t.id)).length }
}

export function levelStats(cats: RoadmapCategory[], completed: string[]): Record<Level, Stats> {
  const tagged = cats.flatMap((c) => c.topics.map((t) => ({ t, level: levelOf(t, c.id) })))
  return Object.fromEntries(LEVELS.map((l) => [l, statsFor(tagged.filter((x) => x.level === l).map((x) => x.t), completed)])) as Record<Level, Stats>
}

export const topicMatches = (t: Topic, cat: RoadmapCategory, f: Filters) => {
  if (f.level !== 'All' && levelOf(t, cat.id) !== f.level) return false
  if (f.status !== 'All' && t.status !== f.status) return false
  const q = f.q.trim().toLowerCase()
  return !q || `${t.name} ${t.hinglish} ${cat.title}`.toLowerCase().includes(q)
}

// Categories that still have at least one matching topic, each reduced to its matching topics.
// A search that matches a technology's title keeps that technology's topics (subject to the level/status filters).
export function filterRoadmap(cats: RoadmapCategory[], f: Filters): RoadmapCategory[] {
  const q = f.q.trim().toLowerCase()
  return cats
    .map((c) => (q && c.title.toLowerCase().includes(q) ? { ...c, topics: c.topics.filter((t) => topicMatches(t, c, { ...f, q: '' })) } : { ...c, topics: c.topics.filter((t) => topicMatches(t, c, f)) }))
    .filter((c) => c.topics.length > 0)
}

// Learning path: topics grouped Beginner -> Intermediate -> Advanced -> Professional, original order kept inside a level.
export function lanes(c: RoadmapCategory): { level: Level; topics: Topic[] }[] {
  return LEVELS.map((level) => ({ level, topics: c.topics.filter((t) => levelOf(t, c.id) === level) }))
}

// Recommended next topic: the first AVAILABLE, not-yet-completed topic, easiest level first. Null when nothing is available.
export function recommendNext(cats: RoadmapCategory[], completed: string[]): (Topic & { category: string }) | null {
  const all = cats.flatMap((c) => c.topics.map((t) => ({ ...t, category: c.title, level: levelOf(t, c.id) })))
  for (const level of LEVELS) {
    const hit = all.find((t) => t.level === level && t.status === 'available' && !completed.includes(t.id))
    if (hit) return hit
  }
  return null
}

// Progress of one technology, used for prerequisite chips. `state` is only "done" when it has at least one available lesson and all are completed.
export function techProgress(c: RoadmapCategory, completed: string[]): Stats & { state: 'done' | 'partial' | 'none' | 'planned' } {
  const s = statsFor(c.topics, completed)
  const state = s.available === 0 ? 'planned' : s.completed === s.available ? 'done' : s.completed > 0 ? 'partial' : 'none'
  return { ...s, state }
}
