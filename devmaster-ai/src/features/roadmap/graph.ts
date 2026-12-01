import { META } from './meta'

export type Rel = 'selected' | 'before' | 'after' | 'related' | 'none'

export interface Edge { from: string; to: string; kind: 'prereq' | 'related' }

export const prereqEdges = (): Edge[] => Object.entries(META).flatMap(([to, m]) => m.prereqs.map((from) => ({ from, to, kind: 'prereq' as const })))
export const relatedEdges = (): Edge[] => {
  const seen = new Set<string>()
  return Object.entries(META).flatMap(([a, m]) => (m.related ?? []).flatMap((b) => {
    const k = [a, b].sort().join('|')
    if (seen.has(k)) return []
    seen.add(k)
    return [{ from: a, to: b, kind: 'related' as const }]
  }))
}

// Depth = length of the longest prerequisite chain below a technology (roots are 0). Returns null if a cycle exists.
export function depths(): Record<string, number> | null {
  const memo: Record<string, number> = {}
  const visiting = new Set<string>()
  const go = (id: string): number => {
    if (id in memo) return memo[id]
    if (visiting.has(id)) throw new Error('cycle')
    visiting.add(id)
    const d = META[id].prereqs.length ? 1 + Math.max(...META[id].prereqs.map(go)) : 0
    visiting.delete(id)
    return (memo[id] = d)
  }
  try { Object.keys(META).forEach(go) } catch { return null }
  return memo
}

// Everything that must be learned before `id` (direct and indirect).
export function before(id: string): string[] {
  const out = new Set<string>()
  const walk = (x: string) => META[x]?.prereqs.forEach((p) => { if (!out.has(p)) { out.add(p); walk(p) } })
  walk(id)
  return [...out]
}

// Everything that builds on `id` (direct and indirect).
export function after(id: string): string[] {
  const out = new Set<string>()
  const walk = (x: string) => Object.entries(META).forEach(([k, m]) => { if (m.prereqs.includes(x) && !out.has(k)) { out.add(k); walk(k) } })
  walk(id)
  return [...out]
}

export const directNext = (id: string) => Object.entries(META).filter(([, m]) => m.prereqs.includes(id)).map(([k]) => k)

export function relationTo(selected: string | null, id: string): Rel {
  if (!selected) return 'none'
  if (id === selected) return 'selected'
  if (before(selected).includes(id)) return 'before'
  if (after(selected).includes(id)) return 'after'
  if (META[selected]?.related?.includes(id) || META[id]?.related?.includes(selected)) return 'related'
  return 'none'
}

export interface Placed { id: string; col: number; row: number; x: number; y: number }
export const NODE_W = 132
export const NODE_H = 30
const COL_GAP = 176
const ROW_GAP = 40

// Column = depth; rows keep the order in `order` (the roadmap order), so the layout is stable.
export function layout(order: string[]): { nodes: Placed[]; width: number; height: number } | null {
  const d = depths()
  if (!d) return null
  const rows: Record<number, number> = {}
  const nodes = order.filter((id) => id in d).map((id) => {
    const col = d[id]
    const row = (rows[col] = (rows[col] ?? -1) + 1)
    return { id, col, row, x: 8 + col * COL_GAP, y: 8 + row * ROW_GAP }
  })
  const maxCol = Math.max(...nodes.map((n) => n.col))
  const maxRow = Math.max(...Object.values(rows))
  return { nodes, width: 16 + maxCol * COL_GAP + NODE_W, height: 16 + maxRow * ROW_GAP + NODE_H }
}
