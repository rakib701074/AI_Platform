import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { CSS_FIXTURES, CSS_LESSONS, cssLessonById } from '../features/css/content'
import { boxModel, cascadeWinner, cmpSpec, contrastRatio, cubicBezier, EASINGS, luminance, meetsAA, specificity, steps } from '../features/css/cssLogic'
import { parseRgb, sameColor, near } from '../features/css/cssRun'
import { cssCodeKey, cssStarter, parseCssCode } from '../features/css/code'
import { isComplete, moduleProgress, statusFor } from '../features/html/progress'
import { ALL_TOPICS } from '../data/roadmap'
import { TOPIC_LINKS } from '../features/roadmap/meta'
import { modesFor } from '../features/roadmap/modes'

function bilingual(o: unknown, out: { en: string; hi: string }[] = []) {
  if (Array.isArray(o)) o.forEach((x) => bilingual(x, out))
  else if (o && typeof o === 'object') {
    const r = o as Record<string, unknown>
    if (typeof r.en === 'string' && typeof r.hi === 'string') out.push({ en: r.en, hi: r.hi })
    else Object.entries(r).forEach(([k, x]) => { if (typeof x !== 'function' && k !== 'hint') bilingual(x, out) })   // hints may be identical code
  }
  return out
}

describe('CSS course: structure', () => {
  it('has the 14 requested subjects in a Beginner -> Advanced order', () => {
    expect(CSS_LESSONS.map((l) => l.id)).toEqual(['css-basics', 'selectors-specificity', 'cascade-inheritance', 'box-model', 'colors-typography', 'display-positioning', 'flexbox', 'grid', 'responsive', 'transitions-animations', 'pseudo-classes-elements', 'css-variables', 'modern-css', 'accessibility-performance'])
    const rank = { Beginner: 0, Intermediate: 1, Advanced: 2 }
    CSS_LESSONS.forEach((l, i) => {
      if (i) expect(rank[l.level], l.id).toBeGreaterThanOrEqual(rank[CSS_LESSONS[i - 1].level])
      for (const p of l.prerequisites) expect(CSS_LESSONS.findIndex((x) => x.id === p), `${l.id} -> ${p}`).toBeLessThan(i)
    })
    expect(new Set(CSS_LESSONS.map((l) => l.level))).toEqual(new Set(['Beginner', 'Intermediate', 'Advanced']))
    expect(cssLessonById('flexbox')?.title.en).toBe('Flexbox'); expect(cssLessonById('nope')).toBeUndefined()
  })
  it('every lesson has complete content in every part', () => {
    for (const l of CSS_LESSONS) {
      expect(l.objectives.length, l.id).toBeGreaterThanOrEqual(3)
      expect(l.theory.sections.length, l.id).toBeGreaterThanOrEqual(3)
      expect(l.theory.terms.length, l.id).toBeGreaterThanOrEqual(3)
      expect(l.theory.mistakes.length, l.id).toBeGreaterThanOrEqual(2)
      expect(l.theory.practices.length, l.id).toBeGreaterThanOrEqual(2)
      expect(l.theory.notes.length, l.id).toBeGreaterThanOrEqual(1)
      expect(l.showMe.steps.length, l.id).toBeGreaterThanOrEqual(3)
      expect(l.showMe.troubleshooting.length, l.id).toBeGreaterThanOrEqual(2)
      expect(l.practice.checks.length, l.id).toBeGreaterThanOrEqual(4)
      expect(l.quiz.length, l.id).toBe(4)
      expect(l.visual.demoHtml.length, l.id).toBeGreaterThan(10)
      expect(l.practice.starterHtml.length).toBeGreaterThan(10); expect(l.practice.solutionCss.length).toBeGreaterThan(10)
      expect(l.practice.solutionCss, l.id).not.toBe(l.practice.starterCss)
      for (const s of l.showMe.steps) { expect(s.html.length).toBeGreaterThan(5); expect(s.css.length).toBeGreaterThan(5) }
    }
  })
  it('every English / Hinglish pair is filled in and Hinglish is not a copy of English prose', () => {
    for (const l of CSS_LESSONS) {
      const pairs = bilingual(l)
      expect(pairs.length, l.id).toBeGreaterThan(40)
      for (const p of pairs) { expect(p.en.trim().length, l.id).toBeGreaterThan(0); expect(p.hi.trim().length, l.id).toBeGreaterThan(0) }
      for (const p of pairs.filter((x) => x.en.length > 60)) expect(p.hi, l.id).not.toBe(p.en)
    }
  })
  it('quizzes are well formed, with answers spread across positions', () => {
    const pos = new Set<number>()
    for (const l of CSS_LESSONS) for (const q of l.quiz) { expect(q.options.length).toBeGreaterThanOrEqual(3); expect(q.answer).toBeLessThan(q.options.length); expect(q.why.en.length).toBeGreaterThan(8); pos.add(q.answer) }
    expect(pos.size).toBeGreaterThan(1)
  })
  it('the visual for each lesson covers what the course promised', () => {
    const kinds = Object.fromEntries(CSS_LESSONS.map((l) => [l.id, l.visual.kind]))
    expect(kinds).toMatchObject({ 'box-model': 'boxmodel', 'cascade-inheritance': 'cascade', 'selectors-specificity': 'selector', flexbox: 'flex', grid: 'grid', responsive: 'responsive', 'display-positioning': 'positioning', 'transitions-animations': 'animation', 'css-basics': 'process' })
    expect(CSS_LESSONS.find((l) => l.id === 'css-basics')!.visual.scene!.nodes.length).toBeGreaterThanOrEqual(5)
  })
  it('check ids are unique and every check has a label and hint in both languages', () => {
    for (const l of CSS_LESSONS) {
      expect(new Set(l.practice.checks.map((c) => c.id)).size, l.id).toBe(l.practice.checks.length)
      for (const c of l.practice.checks) { expect(c.label.en && c.label.hi && c.hint.en && c.hint.hi, `${l.id}/${c.id}`).toBeTruthy() }
    }
  })
})

describe('CSS course: fixtures prove the checks verify the learner\'s own code', () => {
  it('every lesson has other valid solutions and deliberate failures, and each failure targets real checks', () => {
    for (const l of CSS_LESSONS) {
      const fx = CSS_FIXTURES[l.id]
      expect(fx, l.id).toBeDefined()
      expect(fx.alternatives.length, l.id).toBeGreaterThanOrEqual(1)
      expect(fx.mutations.length, l.id).toBeGreaterThanOrEqual(5)
      const ids = new Set(l.practice.checks.map((c) => c.id))
      for (const m of fx.mutations) { expect(m.breaks.length, `${l.id}/${m.name}`).toBeGreaterThan(0); for (const b of m.breaks) expect(ids.has(b), `${l.id}/${m.name} -> ${b}`).toBe(true) }
    }
  })
  it('every check is covered by at least one deliberate failure', () => {
    for (const l of CSS_LESSONS) {
      const covered = new Set(CSS_FIXTURES[l.id].mutations.flatMap((m) => m.breaks))
      expect(l.practice.checks.filter((c) => !covered.has(c.id)).map((c) => c.id), l.id).toEqual([])
    }
  })
  it('every fixture really changes the reference solution (no no-op fixtures)', () => {
    for (const l of CSS_LESSONS) {
      const sol = { html: l.practice.solutionHtml, css: l.practice.solutionCss }
      for (const f of [...CSS_FIXTURES[l.id].mutations, ...CSS_FIXTURES[l.id].alternatives]) {
        const out = f.apply(sol)
        expect(`${out.html}\u0000${out.css}`, `${l.id}/${f.name}`).not.toBe(`${sol.html}\u0000${sol.css}`)
      }
    }
  })
  it('there is a browser self-test for the computed-style checks and an npm script to run it', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
    expect(pkg.scripts['test:browser']).toContain('browser-selftest')
    expect(readFileSync('scripts/browser-selftest.mjs', 'utf8')).toContain('/selftest/css')
  })
})

describe('CSS course: safety', () => {
  const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : [p] })
  it('no CSS-course frame ever allows scripts: only allow-same-origin is used', () => {
    for (const f of files('src/features/css').filter((x) => /\.(ts|tsx)$/.test(x))) {
      const text = readFileSync(f, 'utf8')
      if (f.endsWith('selfTest.ts')) continue
      // Quoted sandbox tokens only: comments may legitimately say "no allow-scripts".
      expect(/['"]allow-scripts/.test(text), f).toBe(false)
      expect(/['"]allow-(top-navigation|forms|popups|modals|downloads)/.test(text), f).toBe(false)
    }
    expect(readFileSync('src/features/css/cssRun.ts', 'utf8')).toContain("'allow-same-origin'")
    expect(readFileSync('src/features/css/visuals/common.tsx', 'utf8')).toContain('sandbox="allow-same-origin"')
  })
  it('the document builder escapes a closing style tag so CSS cannot break out of the style element', async () => {
    const { buildCssDoc } = await import('../features/css/cssRun')
    const { JSDOM } = await import('jsdom')
    const doc = new JSDOM(buildCssDoc({ html: '<p>x</p>', css: 'p{color:red}</style><script>alert(1)</script>' })).window.document
    expect(doc.querySelectorAll('script').length).toBe(0)           // nothing escaped into the page as an element
    expect(doc.querySelectorAll('style').length).toBe(1)
    expect(doc.body.textContent).toBe('x')                           // the body is only the learner's HTML
  }, 30000)   // loading jsdom is slow on a busy machine; the default 5s limit was marginal
})

describe('CSS logic: specificity', () => {
  const s = specificity
  it('counts ids, classes/attributes/pseudo-classes and types/pseudo-elements', () => {
    expect(s('p')).toEqual([0, 0, 1]); expect(s('.a')).toEqual([0, 1, 0]); expect(s('#a')).toEqual([1, 0, 0]); expect(s('*')).toEqual([0, 0, 0])
    expect(s('#menu .link')).toEqual([1, 1, 0]); expect(s('.link.active')).toEqual([0, 2, 0]); expect(s('ul li a')).toEqual([0, 0, 3])
    expect(s('a[href^="https"]')).toEqual([0, 1, 1]); expect(s('li:nth-child(2n+1)')).toEqual([0, 1, 1]); expect(s('p::first-line')).toEqual([0, 0, 2])
    expect(s('a:hover')).toEqual([0, 1, 1]); expect(s('div > p + span ~ em')).toEqual([0, 0, 4])
  })
  it('handles :is, :not, :has and :where like the spec', () => {
    expect(s(':where(.a, #b)')).toEqual([0, 0, 0]); expect(s(':is(.a, #b)')).toEqual([1, 0, 0]); expect(s('p:not(.x)')).toEqual([0, 1, 1])
    expect(s('p:not(#x, .y)')).toEqual([1, 0, 1]); expect(s('a:has(> img.big)')).toEqual([0, 1, 2])
  })
  it('ignores strings inside attribute selectors', () => { expect(s('a[title="#fake .not"]')).toEqual([0, 1, 1]) })
  it('compares tuples lexicographically', () => { expect(cmpSpec([1, 0, 0], [0, 9, 9])).toBeGreaterThan(0); expect(cmpSpec([0, 1, 0], [0, 1, 0])).toBe(0); expect(cmpSpec([0, 0, 2], [0, 1, 0])).toBeLessThan(0) })
})

describe('CSS logic: cascade', () => {
  const r = (id: string, selector: string, order: number, important = false) => ({ id, selector, value: id, important, order })
  it('class beats type; id beats many classes; later wins on equal specificity', () => {
    expect(cascadeWinner([r('a', 'p', 0), r('b', '.x', 1)]).winner).toBe('b')
    expect(cascadeWinner([r('a', '.a.b.c', 0), r('b', '#i', 1)]).winner).toBe('b')
    expect(cascadeWinner([r('a', '.x', 0), r('b', '.y', 1), r('c', '.z', 2)]).winner).toBe('c')            // equal specificity: last wins
    expect(cascadeWinner([r('a', '.x', 0), r('b', 'p.x', 1), r('c', '.x', 2)]).winner).toBe('b')            // p.x is (0,1,1): more specific than a later .x
    expect(cascadeWinner([r('a', '#i', 0), r('b', 'p', 1)]).winner).toBe('a')
  })
  it('importance and inline styles', () => {
    expect(cascadeWinner([r('a', '#i', 0), r('b', 'p', 1, true)]).winner).toBe('b')
    expect(cascadeWinner([r('a', '#i', 0)], { value: 'x' }).winner).toBe('inline')
    expect(cascadeWinner([r('a', '.a', 0, true)], { value: 'x' }).winner).toBe('a')
    expect(cascadeWinner([r('a', '#i', 0, true)], { value: 'x', important: true }).winner).toBe('inline')
  })
  it('explains why each loser lost', () => {
    const res = cascadeWinner([r('a', 'p', 0), r('b', '.x', 1)])
    expect(res.ranked.map((x) => x.id)).toEqual(['b', 'a']); expect(res.ranked[1].reason).toBe('lost: lower specificity')
    expect(cascadeWinner([r('a', '.x', 0), r('b', '.x', 1)]).ranked[1].reason).toBe('lost: earlier in the source')
    expect(cascadeWinner([r('a', '#i', 0, false), r('b', 'p', 1, true)]).ranked[1].reason).toBe('lost: not !important')
    expect(cascadeWinner([]).winner).toBe('')
  })
})

describe('CSS logic: easing, contrast and the box model', () => {
  it('cubic-bezier starts at 0, ends at 1, is monotonic for the standard curves and linear is the identity', () => {
    for (const bz of Object.values(EASINGS)) { expect(cubicBezier(bz, 0)).toBe(0); expect(cubicBezier(bz, 1)).toBe(1); let prev = 0; for (let x = 0.05; x <= 1; x += 0.05) { const y = cubicBezier(bz, x); expect(y).toBeGreaterThanOrEqual(prev - 1e-9); prev = y } }
    expect(cubicBezier(EASINGS.linear, 0.37)).toBeCloseTo(0.37, 3)
    expect(cubicBezier(EASINGS['ease-in'], 0.5)).toBeLessThan(0.5); expect(cubicBezier(EASINGS['ease-out'], 0.5)).toBeGreaterThan(0.5)
  })
  it('steps() jumps at the end of each interval', () => { expect(steps(4, 0)).toBe(0); expect(steps(4, 0.24)).toBe(0); expect(steps(4, 0.25)).toBe(0.25); expect(steps(4, 0.99)).toBe(0.75); expect(steps(4, 1)).toBe(1) })
  it('WCAG contrast: black on white is 21:1, grey #777 on white is just below AA', () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5); expect(contrastRatio([255, 255, 255], [255, 255, 255])).toBeCloseTo(1, 5)
    const g = contrastRatio([0x77, 0x77, 0x77], [255, 255, 255]); expect(g).toBeGreaterThan(4.4); expect(g).toBeLessThan(4.5); expect(meetsAA(g)).toBe(false); expect(meetsAA(g, true)).toBe(true)
    expect(luminance([255, 255, 255])).toBeCloseTo(1, 5); expect(luminance([0, 0, 0])).toBe(0)
  })
  it('box model arithmetic for content-box and border-box', () => {
    const base = { width: 200, height: 100, padding: 10, border: 5, margin: 20 }
    expect(boxModel({ ...base, sizing: 'content-box' })).toEqual({ contentW: 200, contentH: 100, paddingW: 220, paddingH: 120, borderW: 230, borderH: 130, marginW: 270, marginH: 170 })
    expect(boxModel({ ...base, sizing: 'border-box' })).toMatchObject({ contentW: 170, contentH: 70, borderW: 200, borderH: 100, marginW: 240 })
    expect(boxModel({ width: 20, height: 20, padding: 20, border: 5, margin: 0, sizing: 'border-box' }).contentW).toBe(0)
  })
  it('colour parsing handles rgb, rgba, slash alpha and srgb forms', () => {
    expect(parseRgb('rgb(1, 2, 3)')).toEqual([1, 2, 3, 1]); expect(parseRgb('rgba(1, 2, 3, 0.5)')).toEqual([1, 2, 3, 0.5]); expect(parseRgb('rgb(1 2 3 / 50%)')).toEqual([1, 2, 3, 0.5])
    expect(parseRgb('color(srgb 1 0 0)')).toEqual([255, 0, 0, 1]); expect(parseRgb('red')).toBeNull()
    expect(sameColor('rgb(1, 2, 3)', 'rgb(1, 2, 3)')).toBe(true); expect(sameColor('rgb(1, 2, 3)', 'rgb(9, 2, 3)')).toBe(false); expect(near(10, 10.4, 0.5)).toBe(true)
  })
})

describe('CSS course: progress and roadmap', () => {
  const l = CSS_LESSONS[0]
  it('code round-trips and a lesson is not started until the code changes', () => {
    const start = cssStarter(l)
    expect(parseCssCode(cssCodeKey(start))).toEqual(start); expect(parseCssCode('not json')).toBeNull(); expect(parseCssCode(undefined)).toBeNull()
    expect(statusFor(cssCodeKey(start), undefined)).toBe('not-started'); expect(statusFor(cssCodeKey(start), { code: cssCodeKey(start) })).toBe('not-started')
    expect(statusFor(cssCodeKey(start), { code: cssCodeKey({ ...start, css: start.css + ' ' }) })).toBe('in-progress')
  })
  it('completion needs BOTH the passed task and a passing quiz, and the solution flag does not complete anything', () => {
    expect(isComplete({ practicePassed: true, quizBest: 69 })).toBe(false); expect(isComplete({ practicePassed: false, quizBest: 100 })).toBe(false)
    expect(isComplete({ solutionViewed: true, quizBest: 100 })).toBe(false); expect(isComplete({ practicePassed: true, quizBest: 70 })).toBe(true)
    expect(moduleProgress(CSS_LESSONS, { [CSS_LESSONS[0].id]: { practicePassed: true, quizBest: 100 }, [CSS_LESSONS[1].id]: { quizBest: 100 } })).toEqual({ done: 1, total: 14, pct: 7 })
  })
  it('roadmap topics link to real CSS lessons, and a topic naming two lessons names both consistently', () => {
    for (const [name, link] of Object.entries(TOPIC_LINKS).filter(([, x]) => x.css)) {
      expect(ALL_TOPICS.find((t) => t.name === name)?.status, name).toBe('available')
      for (const id of link.css!) { expect(cssLessonById(id), `${name}/${id}`).toBeDefined(); expect(cssLessonById(id)!.roadmapTopic, `${id} names ${name}`).toBe(name) }
      expect(link.verified, name).toBe(true)
    }
    for (const lesson of CSS_LESSONS.filter((x) => x.roadmapTopic)) expect(TOPIC_LINKS[lesson.roadmapTopic!]?.css, lesson.id).toContain(lesson.id)
    expect(TOPIC_LINKS['Flexbox & Grid'].css).toEqual(['flexbox', 'grid'])
  })
  it('the roadmap modal shows modes derived from the lessons, per lesson', () => {
    const m = modesFor('Flexbox & Grid')
    expect(m.css?.lessons.map((x) => x.id)).toEqual(['flexbox', 'grid']); expect(m.css?.verified).toBe(true)
    const fx = cssLessonById('flexbox')!
    expect(m.css?.lessons[0].modes.practical).toBe(`${fx.practice.checks.length} checks on browser-computed styles`)
    expect(modesFor('Responsive Design').css?.lessons).toHaveLength(1)
  })
})
