import { CSS_FIXTURES, CSS_LESSONS } from './content'
import { evaluateCss, mountFrame, makeCtx, parseRgb } from './cssRun'
import { boxModel, cascadeWinner, cubicBezier, EASINGS, type CascadeRule } from './cssLogic'
import type { CssSource } from './types'

// Runs in a REAL browser (see scripts/browser-selftest.mjs). Computed styles, media queries and layout do not exist in jsdom,
// so this is where every task check is proven against the real engine.
export interface LessonReport { id: string; solution: string[]; starterAllPass: boolean; alternatives: string[]; mutations: string[]; uncoveredChecks: string[]; checks: number; mutationCount: number; alternativeCount: number }
export interface SelfTestReport { ok: boolean; userAgent: string; lessons: LessonReport[]; agreement: string[]; counts: { lessons: number; checks: number; mutations: number; alternatives: number; agreementCases: number } }

const failed = (r: { id: string; passed: boolean }[]) => r.filter((x) => !x.passed).map((x) => x.id)

export async function runCssSelfTest(): Promise<SelfTestReport> {
  const lessons: LessonReport[] = []
  for (const l of CSS_LESSONS) {
    const fx = CSS_FIXTURES[l.id] ?? { alternatives: [], mutations: [] }
    const sol: CssSource = { html: l.practice.solutionHtml, css: l.practice.solutionCss }
    const rep: LessonReport = { id: l.id, solution: [], starterAllPass: false, alternatives: [], mutations: [], uncoveredChecks: [], checks: l.practice.checks.length, mutationCount: fx.mutations.length, alternativeCount: fx.alternatives.length }
    rep.solution = failed(await evaluateCss(l.practice.checks, sol))
    const starter = await evaluateCss(l.practice.checks, { html: l.practice.starterHtml, css: l.practice.starterCss })
    rep.starterAllPass = starter.every((x) => x.passed)
    for (const a of fx.alternatives) {
      try { const f = failed(await evaluateCss(l.practice.checks, a.apply(sol))); if (f.length) rep.alternatives.push(`${a.name}: should pass but failed ${f.join(',')}`) } catch (e) { rep.alternatives.push(`${a.name}: ${(e as Error).message}`) }
    }
    const covered = new Set<string>()
    for (const m of fx.mutations) {
      try {
        const f = failed(await evaluateCss(l.practice.checks, m.apply(sol)))
        const missing = m.breaks.filter((b) => !f.includes(b))
        if (missing.length) rep.mutations.push(`${m.name}: expected to break ${missing.join(',')} but it still passed`)
        m.breaks.forEach((b) => covered.add(b))
      } catch (e) { rep.mutations.push(`${m.name}: ${(e as Error).message}`) }
    }
    rep.uncoveredChecks = l.practice.checks.map((c) => c.id).filter((id) => !covered.has(id))
    lessons.push(rep)
  }
  const agreement = await runAgreement()
  const ok = lessons.every((r) => !r.solution.length && !r.starterAllPass && !r.alternatives.length && !r.mutations.length && !r.uncoveredChecks.length) && agreement.length === 0
  return {
    ok, userAgent: navigator.userAgent, lessons, agreement,
    counts: { lessons: lessons.length, checks: lessons.reduce((n, r) => n + r.checks, 0), mutations: lessons.reduce((n, r) => n + r.mutationCount, 0), alternatives: lessons.reduce((n, r) => n + r.alternativeCount, 0), agreementCases: AGREEMENT_CASES },
  }
}

// ---- agreement between the pure logic used by the visuals and the real browser engine -----------------------------
export let AGREEMENT_CASES = 0
const CASCADE_CASES: { name: string; rules: CascadeRule[]; inline?: { value: string; important?: boolean }; element: string }[] = [
  { name: 'class beats type', element: '<p class="a">x</p>', rules: [{ id: 'r1', selector: 'p', value: 'red', order: 0 }, { id: 'r2', selector: '.a', value: 'blue', order: 1 }] },
  { name: 'id beats many classes', element: '<p id="i" class="a b c">x</p>', rules: [{ id: 'r1', selector: '.a.b.c', value: 'red', order: 0 }, { id: 'r2', selector: '#i', value: 'blue', order: 1 }] },
  { name: 'type + class beats a later class', element: '<p class="a">x</p>', rules: [{ id: 'r1', selector: '.a', value: 'red', order: 0 }, { id: 'r2', selector: 'p.a', value: 'blue', order: 1 }, { id: 'r3', selector: '.a', value: 'green', order: 2 }] },
  { name: 'earlier more specific wins', element: '<p id="i">x</p>', rules: [{ id: 'r1', selector: '#i', value: 'red', order: 0 }, { id: 'r2', selector: 'p', value: 'blue', order: 1 }] },
  { name: '!important beats id', element: '<p id="i" class="a">x</p>', rules: [{ id: 'r1', selector: '#i', value: 'red', order: 0 }, { id: 'r2', selector: '.a', value: 'blue', important: true, order: 1 }] },
  { name: 'inline beats id', element: '<p id="i">x</p>', rules: [{ id: 'r1', selector: '#i', value: 'red', order: 0 }], inline: { value: 'green' } },
  { name: '!important rule beats inline', element: '<p class="a">x</p>', rules: [{ id: 'r1', selector: '.a', value: 'red', important: true, order: 0 }], inline: { value: 'green' } },
  { name: 'inline !important beats !important rule', element: '<p id="i">x</p>', rules: [{ id: 'r1', selector: '#i', value: 'red', important: true, order: 0 }], inline: { value: 'green', important: true } },
  { name: 'attribute equals class', element: '<a class="a" href="#">x</a>', rules: [{ id: 'r1', selector: 'a[href]', value: 'red', order: 0 }, { id: 'r2', selector: '.a', value: 'blue', order: 1 }] },
  { name: ':not takes its argument', element: '<p id="i" class="a">x</p>', rules: [{ id: 'r1', selector: 'p:not(#zzz)', value: 'red', order: 0 }, { id: 'r2', selector: '.a.a', value: 'blue', order: 1 }] },
  { name: ':where is zero', element: '<p class="a">x</p>', rules: [{ id: 'r1', selector: ':where(.a)', value: 'red', order: 1 }, { id: 'r2', selector: 'p', value: 'blue', order: 0 }] },
  { name: 'pseudo-class counts as class', element: '<p class="a b">x</p>', rules: [{ id: 'r1', selector: 'p:first-child', value: 'red', order: 0 }, { id: 'r2', selector: 'p.a', value: 'blue', order: 1 }] },
  { name: 'descendant types add up', element: '<div><ul><li class="a">x</li></ul></div>', rules: [{ id: 'r1', selector: 'div ul li', value: 'red', order: 0 }, { id: 'r2', selector: '.a', value: 'blue', order: 1 }] },
]

const named: Record<string, string> = { red: 'rgb(255, 0, 0)', blue: 'rgb(0, 0, 255)', green: 'rgb(0, 128, 0)' }

async function runAgreement(): Promise<string[]> {
  const issues: string[] = []
  AGREEMENT_CASES = 0
  // 1. cascade winner
  for (const c of CASCADE_CASES) {
    AGREEMENT_CASES++
    const css = c.rules.map((r) => `${r.selector} { color: ${r.value}${r.important ? ' !important' : ''}; }`).join('\n')
    const html = c.inline ? c.element.replace('>', ` style="color: ${c.inline.value}${c.inline.important ? ' !important' : ''}">`) : c.element
    const frame = await mountFrame({ html, css })
    try {
      const ctx = makeCtx(frame)
      const el = ctx.doc.body.querySelector('p, a, li')!
      const real = ctx.cs(el, 'color')
      const win = cascadeWinner(c.rules, c.inline)
      const expected = win.winner === 'inline' ? c.inline!.value : c.rules.find((r) => r.id === win.winner)!.value
      if (real !== named[expected]) issues.push(`cascade "${c.name}": predicted ${expected} (${named[expected]}), browser says ${real}`)
    } finally { frame.remove() }
  }
  // 2. box model arithmetic vs measured layout
  const boxes = [
    { width: 200, height: 100, padding: 10, border: 5, margin: 20, sizing: 'content-box' as const },
    { width: 200, height: 100, padding: 10, border: 5, margin: 20, sizing: 'border-box' as const },
    { width: 120, height: 60, padding: 0, border: 0, margin: 0, sizing: 'content-box' as const },
    { width: 300, height: 80, padding: 24, border: 2, margin: 8, sizing: 'border-box' as const },
  ]
  for (const b of boxes) {
    AGREEMENT_CASES++
    const frame = await mountFrame({ html: '<div class="b"></div>', css: `.b{width:${b.width}px;height:${b.height}px;padding:${b.padding}px;border:${b.border}px solid #000;margin:${b.margin}px;box-sizing:${b.sizing};}body{margin:0}` })
    try {
      const r = makeCtx(frame).rect('.b')!
      const m = boxModel(b)
      if (Math.abs(r.width - m.borderW) > 0.5 || Math.abs(r.height - m.borderH) > 0.5) issues.push(`box ${JSON.stringify(b)}: predicted border box ${m.borderW}x${m.borderH}, browser ${r.width}x${r.height}`)
    } finally { frame.remove() }
  }
  // 3. cubic-bezier easing vs the Web Animations engine
  for (const [name, bz] of Object.entries(EASINGS)) {
    AGREEMENT_CASES++
    const frame = await mountFrame({ html: '<div class="m"></div>', css: '.m{position:absolute;left:0;width:10px;height:10px}' })
    try {
      const ctx = makeCtx(frame)
      const el = ctx.$('.m') as HTMLElement
      const anim = el.animate([{ left: '0px' }, { left: '100px' }], { duration: 1000, easing: name === 'linear' ? 'linear' : `cubic-bezier(${bz.join(',')})`, fill: 'both' })
      anim.pause()
      for (const t of [0.1, 0.25, 0.5, 0.75, 0.9]) {
        anim.currentTime = t * 1000
        const got = parseFloat(ctx.cs(el, 'left')) / 100
        const want = cubicBezier(bz, t)
        if (Math.abs(got - want) > 0.02) issues.push(`easing ${name} at ${t}: predicted ${want.toFixed(3)}, browser ${got.toFixed(3)}`)
      }
    } finally { frame.remove() }
  }
  // 4. media query list: the real engine reports different results at different viewport widths
  AGREEMENT_CASES++
  {
    const frame = await mountFrame({ html: '<p class="x">x</p>', css: '.x{color:red}@media (min-width:600px){.x{color:blue}}' }, 800)
    try {
      const ctx = makeCtx(frame)
      const wide = ctx.cs('.x', 'color')
      const narrow = ctx.at(400, () => ctx.cs('.x', 'color'))
      if (wide !== named.blue || narrow !== named.red) issues.push(`media query: wide=${wide} narrow=${narrow}`)
    } finally { frame.remove() }
  }
  void parseRgb
  return issues
}
