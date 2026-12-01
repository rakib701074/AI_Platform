// Pure CSS logic used by the visualisations. These are independent re-implementations of rules the browser applies;
// the browser self-test compares them against the real engine so they cannot drift silently.

export type Spec = [number, number, number]
export const cmpSpec = (a: Spec, b: Spec) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]

function splitTop(s: string): string[] {
  const out: string[] = []; let d = 0, cur = ''
  for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && d === 0) { out.push(cur); cur = '' } else cur += ch }
  out.push(cur); return out.map((x) => x.trim()).filter(Boolean)
}

// Specificity of ONE complex selector as (ids, classes/attributes/pseudo-classes, types/pseudo-elements).
export function specificity(selector: string): Spec {
  const s = selector.replace(/"[^"]*"|'[^']*'/g, '""')
  let a = 0, b = 0, c = 0
  let rest = ''
  for (let i = 0; i < s.length;) {
    const m = /^:(is|not|has|where|matches)\(/i.exec(s.slice(i))
    if (!m) { rest += s[i]; i++; continue }
    let d = 1, j = i + m[0].length
    while (j < s.length && d > 0) { if (s[j] === '(') d++; else if (s[j] === ')') d--; j++ }
    if (m[1].toLowerCase() !== 'where') {
      const best = splitTop(s.slice(i + m[0].length, j - 1)).map(specificity).reduce<Spec>((x, y) => (cmpSpec(x, y) >= 0 ? x : y), [0, 0, 0])
      a += best[0]; b += best[1]; c += best[2]
    }
    i = j
  }
  a += (rest.match(/#[\w-]+/g) ?? []).length; rest = rest.replace(/#[\w-]+/g, '')
  b += (rest.match(/\[[^\]]*\]/g) ?? []).length; rest = rest.replace(/\[[^\]]*\]/g, '')
  const pe = /::[\w-]+|:(before|after|first-line|first-letter)\b/gi
  c += (rest.match(pe) ?? []).length; rest = rest.replace(pe, '')
  const pc = /:[\w-]+(\([^)]*\))?/g
  b += (rest.match(pc) ?? []).length; rest = rest.replace(pc, '')
  b += (rest.match(/\.[\w-]+/g) ?? []).length; rest = rest.replace(/\.[\w-]+/g, '')
  c += (rest.match(/(^|[\s>+~])[a-zA-Z][\w-]*/g) ?? []).length
  return [a, b, c]
}

export interface CascadeRule { id: string; selector: string; value: string; important?: boolean; order: number }
export interface CascadeResult { winner: string; ranked: { id: string; spec: Spec; important: boolean; inline: boolean; order: number; reason: string }[] }

// Which declaration wins for one property. Assumes every listed rule already matches the element.
// Order of comparison (author origin): importance, inline style, specificity, then source order (later wins).
export function cascadeWinner(rules: CascadeRule[], inline?: { value: string; important?: boolean }): CascadeResult {
  const items = rules.map((r) => ({ id: r.id, spec: specificity(r.selector), important: !!r.important, inline: false, order: r.order }))
  if (inline) items.push({ id: 'inline', spec: [0, 0, 0] as Spec, important: !!inline.important, inline: true, order: Number.MAX_SAFE_INTEGER })
  const key = (x: (typeof items)[number]) => [x.important ? 1 : 0, x.inline ? 1 : 0, ...x.spec, x.order]
  const ranked = [...items].sort((p, q) => { const a = key(p), b = key(q); for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return b[i] - a[i]; return 0 })
  const out = ranked.map((x, i) => {
    let reason = 'winner'
    if (i > 0) {
      const w = ranked[0]
      reason = x.important !== w.important ? 'lost: not !important' : x.inline !== w.inline ? 'lost: inline style beats selectors' : cmpSpec(x.spec, w.spec) !== 0 ? 'lost: lower specificity' : 'lost: earlier in the source'
    }
    return { ...x, reason }
  })
  return { winner: ranked[0]?.id ?? '', ranked: out }
}

// ---- easing ------------------------------------------------------------------------------------
export type Bezier = [number, number, number, number]
export const EASINGS: Record<string, Bezier> = {
  linear: [0, 0, 1, 1], ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1],
}
// Output progress for input progress x (0..1) of cubic-bezier(x1,y1,x2,y2), solving x(t)=x by bisection.
export function cubicBezier([x1, y1, x2, y2]: Bezier, x: number): number {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const bez = (t: number, a: number, b: number) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t * t + t ** 3
  let lo = 0, hi = 1
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (bez(mid, x1, x2) < x) lo = mid; else hi = mid }
  return bez((lo + hi) / 2, y1, y2)
}
// steps(n, jump-end): progress jumps at the end of each interval.
export const steps = (n: number, x: number) => (x >= 1 ? 1 : Math.floor(Math.max(0, x) * n) / n)

// ---- colour contrast (WCAG 2.x) ----------------------------------------------------------------
export function luminance([r, g, b]: [number, number, number]): number {
  const f = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
export function contrastRatio(fg: [number, number, number], bg: [number, number, number]): number {
  const a = luminance(fg), b = luminance(bg)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}
// AA needs 4.5:1 for normal text and 3:1 for large text (>= 24px, or >= 18.66px bold).
export const meetsAA = (ratio: number, large = false) => ratio >= (large ? 3 : 4.5)

// ---- box model ---------------------------------------------------------------------------------
export interface BoxInput { width: number; height: number; padding: number; border: number; margin: number; sizing: 'content-box' | 'border-box' }
export interface BoxOut { contentW: number; contentH: number; paddingW: number; paddingH: number; borderW: number; borderH: number; marginW: number; marginH: number }
export function boxModel(i: BoxInput): BoxOut {
  const extra = (i.padding + i.border) * 2
  const contentW = i.sizing === 'border-box' ? Math.max(0, i.width - extra) : i.width
  const contentH = i.sizing === 'border-box' ? Math.max(0, i.height - extra) : i.height
  const paddingW = contentW + i.padding * 2, paddingH = contentH + i.padding * 2
  const borderW = paddingW + i.border * 2, borderH = paddingH + i.border * 2
  return { contentW, contentH, paddingW, paddingH, borderW, borderH, marginW: borderW + i.margin * 2, marginH: borderH + i.margin * 2 }
}
