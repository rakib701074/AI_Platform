import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { JS_FIXTURES, JS_LESSONS, jsLessonById } from '../features/js/content'
import { buildSandboxDoc, FILE_MARK, LIMITS, parseSourceKey, SANDBOX_ATTR, SANDBOX_CSP, sourceKey, splitFiles } from '../features/js/sandboxDoc'
import { navigationLockdownActive, statusMessage } from '../features/js/sandbox'
import { closureModel, domModel, loopCode, loopModel, memoryCode, memoryModel, MemoryError, modulesModel, promiseModel, stackModel, stackLines } from '../features/js/visualLogic'
import { isComplete } from '../features/html/progress'
import { ALL_TOPICS } from '../data/roadmap'
import { TOPIC_LINKS } from '../features/roadmap/meta'
import { modesFor } from '../features/roadmap/modes'

const bi = (x: unknown): boolean => !!x && typeof x === 'object' && typeof (x as { en: unknown }).en === 'string' && typeof (x as { hi: unknown }).hi === 'string' && (x as { en: string }).en.trim().length > 0 && (x as { hi: string }).hi.trim().length > 0

function bilingualOk(o: unknown, path: string, bad: string[]) {
  if (Array.isArray(o)) o.forEach((x, i) => bilingualOk(x, `${path}[${i}]`, bad))
  else if (o && typeof o === 'object') {
    const r = o as Record<string, unknown>
    if ('en' in r && 'hi' in r && Object.keys(r).length === 2) { if (!bi(r)) bad.push(path) }
    else Object.entries(r).forEach(([k, v]) => { if (typeof v !== 'function') bilingualOk(v, `${path}.${k}`, bad) })
  }
}

describe('JavaScript course: structure and content', () => {
  it('lessons are unique, ordered Beginner -> Advanced and prerequisites come first', () => {
    const rank = { Beginner: 0, Intermediate: 1, Advanced: 2 }
    expect(new Set(JS_LESSONS.map((l) => l.id)).size).toBe(JS_LESSONS.length)
    JS_LESSONS.forEach((l, i) => {
      if (i) expect(rank[l.level], l.id).toBeGreaterThanOrEqual(rank[JS_LESSONS[i - 1].level])
      for (const p of l.prerequisites) expect(JS_LESSONS.findIndex((x) => x.id === p), `${l.id} -> ${p}`).toBeLessThan(i)
    })
    expect(jsLessonById('variables')?.title.en).toContain('Variables')
    expect(jsLessonById('nope')).toBeUndefined()
  })
  it('the nine requested Beginner lessons exist', () => {
    expect(JS_LESSONS.filter((l) => l.level === 'Beginner').map((l) => l.id)).toEqual(['intro', 'variables', 'data-types', 'operators', 'conditions', 'loops', 'functions', 'arrays-objects', 'strings'])
  })
  it('every lesson has every required part, in both languages', () => {
    for (const l of JS_LESSONS) {
      expect(l.objectives.length, l.id).toBeGreaterThanOrEqual(3)
      expect(l.theory.sections.length, l.id).toBeGreaterThanOrEqual(3)
      expect(l.theory.terms.length, l.id).toBeGreaterThanOrEqual(3)
      expect(l.theory.mistakes.length, l.id).toBeGreaterThanOrEqual(2)
      expect(l.theory.practices.length, l.id).toBeGreaterThanOrEqual(2)
      expect(l.theory.notes.map((n) => n.label), l.id).toEqual(expect.arrayContaining(['Security', 'Performance']))
      expect(l.showMe.steps.length, l.id).toBeGreaterThanOrEqual(2)
      expect(l.showMe.troubleshooting.length, l.id).toBeGreaterThanOrEqual(2)
      expect(l.quiz.length, l.id).toBeGreaterThanOrEqual(4)
      expect(l.practice.checks.length, l.id).toBeGreaterThanOrEqual(3)
      const bad: string[] = []
      bilingualOk({ title: l.title, summary: l.summary, objectives: l.objectives, theory: l.theory, show: l.showMe, task: l.practice.task, checks: l.practice.checks.map((c) => ({ label: c.label, hint: c.hint })), quiz: l.quiz, vis: l.visual }, l.id, bad)
      expect(bad, `missing English or Hinglish text in ${l.id}`).toEqual([])
    }
  })
  it('the correct quiz option is spread over positions (not always the same one)', () => {
    for (const l of JS_LESSONS) expect(new Set(l.quiz.map((q) => q.answer)).size, l.id).toBeGreaterThanOrEqual(2)
    expect(new Set(JS_LESSONS.flatMap((l) => l.quiz.map((q) => q.answer))).size).toBeGreaterThanOrEqual(3)
  })
  it('quiz questions are valid', () => {
    for (const l of JS_LESSONS) l.quiz.forEach((q, i) => { expect(q.options.length, `${l.id}#${i}`).toBeGreaterThanOrEqual(3); expect(q.answer).toBeGreaterThanOrEqual(0); expect(q.answer).toBeLessThan(q.options.length); expect(bi(q.why)).toBe(true) })
  })
  it('task checks are well formed and never contain the reference solution (no answer matching)', () => {
    for (const l of JS_LESSONS) {
      const ids = l.practice.checks.map((c) => c.id)
      expect(new Set(ids).size, l.id).toBe(ids.length)
      expect(l.practice.starter.js, l.id).not.toBe(l.practice.solution.js)
      for (const c of l.practice.checks) {
        expect(() => new Script(`(async function (t) {\n${c.test}\n})`), `${l.id}/${c.id} syntax`).not.toThrow()
        expect(c.test.includes(l.practice.solution.js.trim()), `${l.id}/${c.id} embeds the solution`).toBe(false)
      }
    }
  })
  it('every check is broken by at least one deliberate failure, and each lesson has a valid alternative', () => {
    for (const l of JS_LESSONS) {
      const fx = JS_FIXTURES[l.id]
      expect(fx, l.id).toBeDefined()
      expect(fx.alternatives.length, `${l.id} alternatives`).toBeGreaterThanOrEqual(1)
      const covered = new Set(fx.mutations.flatMap((m) => m.breaks))
      for (const c of l.practice.checks) expect(covered.has(c.id), `${l.id}/${c.id} has no deliberate failure`).toBe(true)
      fx.mutations.forEach((m) => m.breaks.forEach((b) => expect(l.practice.checks.some((c) => c.id === b), `${l.id}: ${m.name} -> ${b}`).toBe(true)))
    }
  })
  it('checks that need the learner code to run are never about log text alone for logic lessons', () => {
    const logic = JS_LESSONS.filter((l) => !['intro'].includes(l.id))
    for (const l of logic) expect(l.practice.checks.some((c) => /\(/.test(c.test) && !/^return t\.logs\.includes\(/.test(c.test.trim())), l.id).toBe(true)
  })
})

describe('JavaScript course: sandbox document (security properties)', () => {
  const src = { html: '<p id="a">x</p>', css: 'p{color:red}', js: 'console.log(1)' }
  it('the frame gets ONLY allow-scripts, and the source never grants same-origin or other powers', () => {
    expect(SANDBOX_ATTR).toBe('allow-scripts')
    // comments may name the forbidden powers; code may not
    const strip = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map((l) => l.replace(/\/\/.*$/, '')).join('\n')
    const code = strip(readFileSync('src/features/js/sandbox.ts', 'utf8')) + strip(readFileSync('src/features/js/sandboxDoc.ts', 'utf8'))
    for (const bad of ['allow-same-origin', 'allow-popups', 'allow-top-navigation', 'allow-downloads', 'allow-modals', 'allow-forms', 'allow-pointer-lock']) expect(code.includes(bad), bad).toBe(false)
    expect(code).toContain("setAttribute('sandbox', SANDBOX_ATTR)")
  })
  it('the CSP blocks network, eval, nested frames, workers, forms and base tags', () => {
    for (const d of ["default-src 'none'", "connect-src 'none'", "frame-src 'none'", "object-src 'none'", "worker-src 'none'", "form-action 'none'", "base-uri 'none'"]) expect(SANDBOX_CSP, d).toContain(d)
    expect(SANDBOX_CSP).not.toContain('unsafe-eval')
    expect(SANDBOX_CSP).not.toMatch(/https?:|\*/)
  })
  it('the document puts the CSP first, then the harness, then learner CSS and code', () => {
    const doc = buildSandboxDoc(src, { token: 'tok', source: src.js })
    const iCsp = doc.indexOf('Content-Security-Policy'), iHarness = doc.indexOf('(function () {'), iCss = doc.indexOf('p{color:red}'), iHtml = doc.indexOf('<p id="a">'), iJs = doc.lastIndexOf('console.log(1)')
    expect(iCsp).toBeGreaterThan(-1)
    expect(iCsp).toBeLessThan(iHarness); expect(iHarness).toBeLessThan(iCss); expect(iCss).toBeLessThan(iHtml); expect(iHtml).toBeLessThan(iJs)
  })
  it('learner text cannot close the script or style element (checked with a real HTML parser)', async () => {
    const { JSDOM } = await import('jsdom')
    const html = buildSandboxDoc({ html: '<p>ok</p>', css: 'a{}</style><script>evil()</script><img src=x>', js: 'var s = "</script><img src=x onerror=evil()>"' }, { token: 't', source: '' })
    const doc = new JSDOM(html).window.document
    expect(doc.querySelectorAll('script').length).toBe(2)     // the harness and the learner script, nothing else
    expect(doc.querySelectorAll('style').length).toBe(1)
    expect(doc.querySelectorAll('img').length).toBe(0)
    expect(doc.body.textContent?.trim()).toContain('ok')
  }, 30000)
  it('the generated harness is valid JavaScript, with and without checks and modules', () => {
    const checks = [{ id: 'a', label: { en: 'a', hi: 'a' }, hint: { en: 'a', hi: 'a' }, test: 'return t.logs.includes("x")' }]
    for (const o of [{ token: 't', source: '' }, { token: 't', source: '', checks, mocks: { fetch: { '/x': { body: { ok: 1 } } } } }, { token: 't', source: '', modules: true }]) {
      const doc = buildSandboxDoc(src, o)
      const harness = /<script>(\(function \(\) \{[\s\S]*?\}\)\(\);)<\/script>/.exec(doc)?.[1]
      expect(harness).toBeTruthy()
      expect(() => new Script(harness!)).not.toThrow()
    }
  })
  it('the harness only posts to the parent with an explicit target, validates the token and caps output', () => {
    const doc = buildSandboxDoc(src, { token: 'tok-123', source: '' })
    expect(doc).toContain('tok-123')
    expect(doc).toContain("rawPost.call(parentWin, m, '*')")
    expect(LIMITS.maxLogLines).toBeLessThanOrEqual(300); expect(LIMITS.maxLogChars).toBeLessThanOrEqual(20000)
    const parent = readFileSync('src/features/js/sandbox.ts', 'utf8')
    expect(parent).toContain('e.source !== frame.contentWindow'); expect(parent).toContain('d.token !== token')
    expect(parent).toContain('frame.remove()')                       // termination = removal
  })
  it('files are split at //// file: markers', () => {
    const f = splitFiles('import {a} from "./a.js"\n//// file: a.js\nexport const a = 1\n//// file: b.js\nx')
    expect(Object.keys(f)).toEqual(['main.js', 'a.js', 'b.js']); expect(f['a.js']).toContain('export const a')
    expect(FILE_MARK.test('//// file: ok.js')).toBe(true); expect(FILE_MARK.test('//// file: ../x.js')).toBe(false)
  })
  it('code is stored and restored without loss, and bad data is ignored', () => {
    expect(parseSourceKey(sourceKey(src))).toEqual(src); expect(parseSourceKey('nope')).toBeNull(); expect(parseSourceKey(undefined)).toBeNull()
  })
  it('navigation lockdown is detected only when the app page restricts frame-src', async () => {
    const { JSDOM } = await import('jsdom')
    const mk = (csp: string) => new JSDOM(`<head>${csp ? `<meta http-equiv="Content-Security-Policy" content="${csp}">` : ''}</head>`).window.document
    expect(navigationLockdownActive(mk(''))).toBe(false)
    expect(navigationLockdownActive(mk("frame-src 'self' about: blob: data:"))).toBe(true)
    expect(navigationLockdownActive(mk('frame-src *'))).toBe(false)
    expect(navigationLockdownActive(mk('frame-src https://evil.example'))).toBe(false)
    expect(navigationLockdownActive(mk("default-src 'self'"))).toBe(false)
    expect(readFileSync('index.html', 'utf8')).toMatch(/Content-Security-Policy" content="frame-src 'self' about: blob: data:"/)
  }, 30000)
  it('every non-ok run status has a message for the learner', () => {
    for (const s of ['timeout', 'navigation', 'flood', 'no-result'] as const) expect(statusMessage(s), s).toBeTruthy()
    expect(statusMessage('ok')).toBeNull()
  })
})

describe('JavaScript course: lab models', () => {
  it('event loop: sync first, then microtasks, then timers by delay (0ms is clamped to 1ms)', () => {
    const order = loopModel([{ type: 'timeout', label: 'T', delay: 0 }, { type: 'promise', label: 'P' }, { type: 'sync', label: 'S' }, { type: 'microtask', label: 'M' }, { type: 'timeout', label: 'T1', delay: 1 }, { type: 'timeout', label: 'T0', delay: 0 }]).map((e) => e.label)
    expect(order).toEqual(['S', 'P', 'M', 'T', 'T1', 'T0'])
    expect(loopCode([{ type: 'timeout', label: 'a', delay: 5 }])).toContain('setTimeout')
  })
  it('call stack: enter/exit events and maximum depth', () => {
    const tree = { name: 'a', calls: [{ name: 'b', calls: [{ name: 'c', calls: [] }] }, { name: 'd', calls: [] }] }
    expect(stackModel(tree).maxDepth).toBe(3)
    expect(stackLines(tree)).toEqual(['enter a', 'enter b', 'enter c', 'exit c', 'exit b', 'enter d', 'exit d', 'exit a', 'max depth 3'])
  })
  it('memory: primitives copy, objects share, spread copies one level', () => {
    const m = memoryModel(['let a = 1', 'let b = a', 'b += 1', 'let o = {n: 1, t: [1]}', 'let p = o', 'p.n = 2', 'let q = {...o}', 'q.n = 3'])
    expect(JSON.parse(m.finalJson)).toEqual({ a: 1, b: 2, o: { n: 2, t: [1] }, p: { n: 2, t: [1] }, q: { n: 3, t: [1] } })
    const last = m.steps[m.steps.length - 1]
    expect(last.vars.o).toBe(last.vars.p); expect(last.vars.q).not.toBe(last.vars.o)
    expect(() => memoryModel(['eval("1")'])).toThrow(MemoryError)
    expect(memoryCode(['let top = 1'])).toContain('(function ()')
  })
  it('closures, DOM propagation, promises and modules', () => {
    expect(closureModel(['make a', 'make b', 'call a', 'call a', 'call b']).lines).toEqual(['a: 1', 'a: 2', 'b: 1'])
    expect(domModel(['outer', 'inner', 'btn'])).toEqual(['capture:outer', 'capture:inner', 'capture:btn', 'bubble:btn', 'bubble:inner', 'bubble:outer'])
    expect(domModel(['outer', 'inner', 'btn'], 'inner')).toEqual(['capture:outer', 'capture:inner', 'capture:btn', 'bubble:btn', 'bubble:inner'])
    expect(promiseModel('resolve', [{ kind: 'then', label: 'A' }, { kind: 'thenThrow', label: 'B' }, { kind: 'then', label: 'C' }, { kind: 'catch', label: 'D' }, { kind: 'finally', label: 'E' }]).order).toEqual(['A', 'B', 'D', 'E'])
    expect(modulesModel({ 'main.js': 'import {a} from "./a.js"; import "./b.js"', 'a.js': 'import "./b.js"', 'b.js': '' })).toEqual(['b.js', 'a.js', 'main.js'])
  })
})

describe('JavaScript course: completion and roadmap integration', () => {
  it('completion needs a passed practical task AND a passed quiz, never just opening or solution viewing', () => {
    expect(isComplete(undefined)).toBe(false)
    expect(isComplete({ solutionViewed: true, quizBest: 100 })).toBe(false)
    expect(isComplete({ practicePassed: true })).toBe(false)
    expect(isComplete({ practicePassed: true, quizBest: 69 })).toBe(false)
    expect(isComplete({ practicePassed: true, quizBest: 70 })).toBe(true)
  })
  it('there is no manual completion button for JavaScript lessons', () => {
    for (const f of ['src/pages/JsLessonPage.tsx', 'src/features/js/JsPractical.tsx', 'src/pages/JsCourse.tsx']) {
      const code = readFileSync(f, 'utf8')
      expect(code, f).not.toMatch(/Mark (as )?complete/i)
    }
    expect(readFileSync('src/pages/JsLessonPage.tsx', 'utf8')).toContain('siblings.every((l) => isComplete(')
  })
  it('practicePassed is only set from a finished run where every check passed', () => {
    const code = readFileSync('src/features/js/JsPractical.tsx', 'utf8')
    expect(code).toMatch(/hidden\.status === 'ok' && visible\.status !== 'timeout' && allPassed\(results\)/)
    expect(code.match(/practicePassed: true/g)?.length).toBe(1)
  })
  it('the roadmap topic is task-verified and lists the real lessons (no manual button)', () => {
    const link = TOPIC_LINKS['Variables, Functions & Arrays']
    expect(link.verified).toBe(true); expect(link.js).toEqual(['variables', 'data-types', 'functions', 'arrays-objects', 'strings'])
    expect(ALL_TOPICS.find((t) => t.name === 'Variables, Functions & Arrays')?.status).toBe('available')
    const m = modesFor('Variables, Functions & Arrays')
    expect(m.js?.lessons.map((l) => l.id)).toEqual(link.js)
    expect(JS_LESSONS.filter((l) => l.roadmapTopic === 'Variables, Functions & Arrays').map((l) => l.id)).toEqual(['variables', 'data-types', 'functions', 'arrays-objects', 'strings'])
  })
  it('existing HTML and CSS progress keys are untouched', () => {
    const js = readFileSync('src/pages/JsLessonPage.tsx', 'utf8')
    expect(js).toContain("'js.progress'"); expect(js).not.toContain("'css.progress'"); expect(js).not.toContain("'html.progress'")
  })
})
