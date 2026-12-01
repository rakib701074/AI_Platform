import type { CheckResult } from '../html/progress'
import type { CssCheck, CssCtx, CssSource } from './types'

// The learner's HTML + CSS is rendered by the browser's real engine in an iframe with `sandbox="allow-same-origin"` and NO
// `allow-scripts`: no script or event handler can run, but the page can read the frame's DOM and computed styles.
export const BASE_WIDTH = 800

export const buildCssDoc = ({ html, css }: CssSource) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css.replace(/<\/style/gi, '<\\/style')}</style></head><body>${html}</body></html>`

export function mountFrame(src: CssSource, width = BASE_WIDTH, offscreen = true): Promise<HTMLIFrameElement> {
  return new Promise((resolve) => {
    const f = document.createElement('iframe')
    f.setAttribute('sandbox', 'allow-same-origin')
    f.setAttribute('aria-hidden', 'true')
    f.tabIndex = -1
    f.style.cssText = `position:fixed;${offscreen ? 'left:-20000px;' : ''}top:0;width:${width}px;height:700px;border:0;pointer-events:none;`
    let done = false
    const finish = () => { if (!done) { done = true; resolve(f) } }
    f.addEventListener('load', finish)
    setTimeout(finish, 4000)
    f.srcdoc = buildCssDoc(src)
    document.body.appendChild(f)
  })
}

// Rules nested in @media / @supports / @container / @layer are returned too (the grouping rule itself is kept before its children).
export function flattenRules(rs: CSSRule[]): CSSRule[] {
  return rs.flatMap((r) => { const kids = (r as CSSGroupingRule).cssRules; return kids ? [r, ...flattenRules([...kids])] : [r] })
}
export const styleRules = (c: CssCtx) => c.rules().filter((r): r is CSSStyleRule => 'selectorText' in r)
export const allCssText = (c: CssCtx) => c.rules().filter((r) => 'selectorText' in r).map((r) => r.cssText).join('\n')

export function makeCtx(frame: HTMLIFrameElement): CssCtx {
  const win = frame.contentWindow as Window
  const doc = frame.contentDocument as Document
  const el = (t: string | Element | null) => (typeof t === 'string' ? doc.querySelector(t) : t)
  const force = () => void doc.body?.offsetWidth
  return {
    doc, win, frame,
    $: (s) => doc.querySelector(s),
    $$: (s) => [...doc.querySelectorAll(s)],
    cs: (t, p) => { const e = el(t); return e ? win.getComputedStyle(e).getPropertyValue(p).trim() : '' },
    cp: (t, pseudo, p) => { const e = el(t); return e ? win.getComputedStyle(e, pseudo).getPropertyValue(p).trim() : '' },
    rules: () => flattenRules([...doc.styleSheets].flatMap((s) => [...s.cssRules])),
    rect: (t) => el(t)?.getBoundingClientRect() ?? null,
    at: (w, fn) => {
      const prev = frame.style.width
      frame.style.width = `${w}px`; force()
      try { return fn() } finally { frame.style.width = prev; force() }
    },
  }
}

// Runs the checks against the learner's code. Always evaluated at BASE_WIDTH, whatever the preview's viewport slider says.
export async function evaluateCss(checks: CssCheck[], src: CssSource): Promise<CheckResult[]> {
  const frame = await mountFrame(src)
  try {
    const ctx = makeCtx(frame)
    return checks.map((c) => { let passed = false; try { passed = !!c.test(ctx) } catch { passed = false } return { id: c.id, passed } })
  } finally { frame.remove() }
}

// ---- value helpers for checks ----------------------------------------------------------------
export const num = (v: string) => { const n = parseFloat(v); return Number.isFinite(n) ? n : NaN }
export const near = (a: number, b: number, tol = 1) => Math.abs(a - b) <= tol
export type Rgb = [number, number, number, number]
// Computed colours come back as rgb()/rgba() (or color(srgb ...) for modern syntax in some engines).
export function parseRgb(v: string): Rgb | null {
  const m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.%]+))?\s*\)$/.exec(v.trim())
  if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4]]
  const c = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)$/.exec(v.trim())
  return c ? [Math.round(+c[1] * 255), Math.round(+c[2] * 255), Math.round(+c[3] * 255), c[4] === undefined ? 1 : +c[4]] : null
}
export const sameColor = (a: string, b: string) => { const x = parseRgb(a), y = parseRgb(b); return !!x && !!y && x.every((v, i) => Math.abs(v - y[i]) < 1.01) }

// Converts any CSS colour string (#hex, name, hsl...) to the browser's computed rgb() form using a probe element.
export function toRgb(c: CssCtx, value: string): string {
  const probe = c.doc.createElement('i')
  probe.style.color = value
  c.doc.body.appendChild(probe)
  const out = c.win.getComputedStyle(probe).color
  probe.remove()
  return out
}

// The first opaque background colour found walking up from an element (white if none): what the text actually sits on.
export function effectiveBg(c: CssCtx, target: string | Element): Rgb {
  let e: Element | null = typeof target === 'string' ? c.$(target) : target
  while (e) {
    const v = parseRgb(c.cs(e, 'background-color'))
    if (v && v[3] >= 1) return v
    e = e.parentElement
  }
  return [255, 255, 255, 1]
}

// Rectangle of an element's rendered text (not its box): shows where the text itself sits.
export function textRect(c: CssCtx, target: string | Element): DOMRect | null {
  const e = typeof target === 'string' ? c.$(target) : target
  if (!e) return null
  const r = c.doc.createRange()
  r.selectNodeContents(e)
  return r.getBoundingClientRect()
}

// Resolves a length written as a custom property value (e.g. "1rem", "2em", "calc(8px * 2)") to computed px the way the browser does.
export function resolvePx(c: CssCtx, value: string): number {
  const probe = c.doc.createElement('div')
  probe.style.cssText = `position:absolute;visibility:hidden;width:${value}`
  c.doc.body.appendChild(probe)
  const w = parseFloat(c.win.getComputedStyle(probe).width)
  probe.remove()
  return w
}

// The serialised text of every style rule whose selector contains `part`: lets a check ask "does THIS rule use var()?".
export function ruleText(c: CssCtx, part: string): string {
  return c.rules().filter((r): r is CSSStyleRule => 'selectorText' in r && (r as CSSStyleRule).selectorText.includes(part)).map((r) => r.cssText).join('\n')
}

// `:focus` only matches while the page itself has focus, which a hidden measurement frame never does. To check what the learner's
// focus styles DO, copy every rule that mentions :focus / :focus-visible / :focus-within with that pseudo-class swapped for a marker
// class, put the marker on the element, run `fn`, then clean up. The result depends only on the learner's own CSS.
export function withForcedFocus<T>(c: CssCtx, el: Element, fn: () => T): T {
  const MARK = '__forced-focus'
  const swap = (s: string) => s.replace(/:focus-visible|:focus-within|:focus/g, `.${MARK}`)
  const copies = c.rules().filter((r): r is CSSStyleRule => 'selectorText' in r && /:focus/.test((r as CSSStyleRule).selectorText)).map((r) => {
    const body = `${swap(r.selectorText)} { ${r.style.cssText} }`
    const media = r.parentRule && 'media' in r.parentRule ? (r.parentRule as CSSMediaRule).media.mediaText : ''
    return media ? `@media ${media} { ${body} }` : body
  })
  const style = c.doc.createElement('style')
  style.textContent = copies.join('\n')
  c.doc.head.appendChild(style)
  el.classList.add(MARK)
  try { return fn() } finally { el.classList.remove(MARK); style.remove() }
}
