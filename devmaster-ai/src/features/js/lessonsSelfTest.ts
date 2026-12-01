import { JS_FIXTURES, JS_LESSONS } from './content'
import { runSandbox, type RunResult } from './sandbox'
import type { JsLesson, JsSource } from './types'
import { closureCode, closureModel, domCode, domModel, loopCode, loopModel, memoryCode, memoryModel, modulesModel, modulesSource, pathFromHtml, promiseCode, promiseModel, stackCode, stackLines, type Link } from './visualLogic'

// Runs in a REAL browser (scripts/browser-selftest-js.mjs). Every task check is proven against the real sandbox:
//  - the reference solution passes every check,  - the starter does NOT pass them all,
//  - each valid alternative solution passes,     - each deliberately broken solution fails exactly the checks it is meant to break,
//  - every check is broken by at least one deliberate failure (so no check is vacuous).
// The visual labs are proven by comparing their MODEL with a real run of the generated program.
export interface LessonReport { id: string; solution: string[]; starterAllPass: boolean; alternatives: string[]; mutations: string[]; uncoveredChecks: string[]; visual: string[]; checks: number; mutationCount: number; alternativeCount: number }
export interface LessonsReport { ok: boolean; userAgent: string; quizAnswers: Record<string, number[]>; lessons: LessonReport[]; comparisons: string[]; counts: { lessons: number; checks: number; mutations: number; alternatives: number; comparisons: number } }

const failed = (r: RunResult, ids: string[]) => ids.filter((id) => r.checks.find((c) => c.id === id)?.passed !== true)
const runChecks = (l: JsLesson, s: JsSource) => runSandbox(s, { checks: l.practice.checks, settleMs: l.practice.settleMs, mocks: l.practice.mocks, modules: l.practice.modules, timeoutMs: 6000 })
const lines = async (js: string, modules = false) => (await runSandbox({ html: '', css: '', js }, { modules, settleMs: 150, timeoutMs: 6000 })).logs.map((x) => x.t)
let comparisonCount = 0
const same = async (name: string, predicted: string[], real: string[], out: string[]) => { comparisonCount++; if (predicted.join('\n') !== real.join('\n')) out.push(`${name}: model ${JSON.stringify(predicted)} vs real ${JSON.stringify(real)}`) }

// A visual is verified by running the SAME scenario the learner sees by default and by a few variations.
async function checkVisual(l: JsLesson, out: string[]) {
  const v = l.visual
  if (v.kind === 'eventloop') {
    const variants = [v.steps, [...v.steps].reverse(), [{ type: 'timeout', label: 'T0', delay: 0 }, { type: 'timeout', label: 'T1', delay: 1 }, { type: 'timeout', label: 'T9', delay: 9 }, { type: 'promise', label: 'P' }, { type: 'sync', label: 'S' }] as typeof v.steps]
    for (const s of variants) await same(`${l.id} eventloop`, loopModel(s).map((e) => e.label), await lines(loopCode(s)), out)
  } else if (v.kind === 'stack') {
    await same(`${l.id} stack`, stackLines(v.tree), await lines(stackCode(v.tree)), out)
    const deep = { name: 'a', calls: [{ name: 'b', calls: [{ name: 'c', calls: [] }] }, { name: 'd', calls: [{ name: 'e', calls: [] }] }] }
    await same(`${l.id} stack deep`, stackLines(deep), await lines(stackCode(deep)), out)
  } else if (v.kind === 'memory') {
    for (const ops of [v.ops, ['let a = 1', 'let b = a', 'b++', 'let o = {x: 1, y: [1, 2]}', 'let p = o', 'p.x = 9', 'let q = {...o}', 'q.y = [3]', 'let r = [...p.y]']]) {
      const m = memoryModel(ops); await same(`${l.id} memory`, [m.finalJson], await lines(memoryCode(ops)), out)
    }
  } else if (v.kind === 'closure') {
    for (const ops of [['make a', 'make b', 'call a', 'call a', 'call b'], ['make a', 'call a', 'reset a', 'call a', 'make b', 'call b', 'call a']]) await same(`${l.id} closure`, closureModel(ops).lines, await lines(closureCode(ops)), out)
  } else if (v.kind === 'dom') {
    const ids = [...v.html.matchAll(/id="([^"]+)"/g)].map((m) => m[1])
    for (const target of ids) for (const stop of [undefined, ...pathFromHtml(v.html, target)]) {
      const path = pathFromHtml(v.html, target)
      await same(`${l.id} dom ${target}/${stop ?? '-'}`, domModel(path, stop), (await runSandbox({ html: v.html, css: '', js: domCode(path, stop) }, { settleMs: 100 })).logs.map((x) => x.t), out)
    }
  } else if (v.kind === 'promise') {
    const cases: { s: 'resolve' | 'reject'; c: Link[] }[] = [
      { s: 'resolve', c: [{ kind: 'then', label: 'A' }, { kind: 'thenThrow', label: 'B' }, { kind: 'then', label: 'C' }, { kind: 'catch', label: 'D' }, { kind: 'finally', label: 'E' }] },
      { s: 'reject', c: [{ kind: 'then', label: 'A' }, { kind: 'catch', label: 'B' }, { kind: 'then', label: 'C' }, { kind: 'finally', label: 'D' }] },
      { s: 'resolve', c: [{ kind: 'finally', label: 'A' }, { kind: 'thenThrow', label: 'B' }, { kind: 'finally', label: 'C' }, { kind: 'catch', label: 'D' }, { kind: 'then', label: 'E' }] },
    ]
    for (const x of cases) await same(`${l.id} promise`, promiseModel(x.s, x.c).order, await lines(promiseCode(x.s, x.c)), out)
  } else if (v.kind === 'modules') {
    const src = modulesSource(v.files)
    await same(`${l.id} modules`, modulesModel(v.files).map((n) => `LOAD ${n}`), await lines(src, true), out)
  }
}

export async function runLessonsSelfTest(): Promise<LessonsReport> {
  const lessons: LessonReport[] = []
  const comparisons: string[] = []
  for (const l of JS_LESSONS) {
    const fx = JS_FIXTURES[l.id] ?? { alternatives: [], mutations: [] }
    const ids = l.practice.checks.map((c) => c.id)
    const sol = l.practice.solution
    const rep: LessonReport = { id: l.id, solution: [], starterAllPass: false, alternatives: [], mutations: [], uncoveredChecks: [], visual: [], checks: ids.length, mutationCount: fx.mutations.length, alternativeCount: fx.alternatives.length }
    const base = await runChecks(l, sol)
    if (base.status !== 'ok') rep.solution.push(`reference run status ${base.status}: ${[...base.errors].join('; ')}`)
    rep.solution.push(...failed(base, ids))
    const st = await runChecks(l, l.practice.starter)
    rep.starterAllPass = st.status === 'ok' && failed(st, ids).length === 0
    for (const a of fx.alternatives) {
      try { const r = await runChecks(l, { ...sol, ...(a.html !== undefined && { html: a.html }), ...(a.css !== undefined && { css: a.css }), ...(a.js !== undefined && { js: a.js }) }); const f = r.status === 'ok' ? failed(r, ids) : ['(run ' + r.status + ')']; if (f.length) rep.alternatives.push(`${a.name}: should pass but failed ${f.join(',')}${r.errors.length ? ' [' + r.errors.join('; ') + ']' : ''}`) } catch (e) { rep.alternatives.push(`${a.name}: ${(e as Error).message}`) }
    }
    const covered = new Set<string>()
    for (const m of fx.mutations) {
      try {
        const r = await runChecks(l, { ...sol, ...(m.html !== undefined && { html: m.html }), ...(m.css !== undefined && { css: m.css }), ...(m.js !== undefined && { js: m.js }) })
        const brokenIds = r.status === 'ok' ? failed(r, ids) : ids   // a run that did not finish counts as failing everything
        const missing = m.breaks.filter((x) => !brokenIds.includes(x))
        if (missing.length) rep.mutations.push(`${m.name}: expected to break ${missing.join(',')} but it still passed`)
        m.breaks.forEach((x) => covered.add(x))
      } catch (e) { rep.mutations.push(`${m.name}: ${(e as Error).message}`) }
    }
    rep.uncoveredChecks = ids.filter((id) => !covered.has(id))
    try { await checkVisual(l, comparisons) } catch (e) { rep.visual.push(`visual check threw: ${(e as Error).message}`) }
    lessons.push(rep)
  }
  const ok = lessons.every((r) => !r.solution.length && !r.starterAllPass && !r.alternatives.length && !r.mutations.length && !r.uncoveredChecks.length && !r.visual.length) && comparisons.length === 0
  return { ok, userAgent: navigator.userAgent, quizAnswers: Object.fromEntries(JS_LESSONS.map((l) => [l.id, l.quiz.map((q) => q.answer)])), lessons, comparisons, counts: { lessons: lessons.length, checks: lessons.reduce((n, r) => n + r.checks, 0), mutations: lessons.reduce((n, r) => n + r.mutationCount, 0), alternatives: lessons.reduce((n, r) => n + r.alternativeCount, 0), comparisons: comparisonCount } }
}
