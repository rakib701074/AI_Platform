import { describe, expect, it } from 'vitest'
import { evaluateAnswer } from '../features/mastery/evaluate'
import { EMPTY_PROGRESS, MIN_ATTEMPTS, readiness } from '../features/mastery/readiness'
import { COVERAGE, TOPICS, topicById, topicForRadar } from '../features/mastery/topics'
import { buildKit } from '../features/mastery/projectInterview'
import { LEVELS } from '../features/mastery/types'
import { runSqlDemo } from '../lib/runners'
import { PROJECTS } from '../data/projects'
import { WATCHLIST } from '../features/radar/watchlist'
import { mergeFlag } from '../hooks/useSharedFlags'

const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor as new (...args: string[]) => (...a: unknown[]) => Promise<void>

// Executes demo JavaScript in Node with a console that formats like the sandbox runner (strings as-is, others JSON).
async function runJsLikeSandbox(code: string): Promise<string[]> {
  const lines: string[] = []
  const fmt = (a: unknown[]) => a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')
  const fn = new AsyncFunction('console', code)
  await fn({ log: (...a: unknown[]) => lines.push(fmt(a)), error: (...a: unknown[]) => lines.push(fmt(a)) })
  await new Promise((r) => setTimeout(r, 80)) // same idea as the 60ms settle in the sandbox runner
  return lines
}

describe('content completeness (every topic)', () => {
  it('has six full topics and an honest coverage matrix', () => {
    expect(TOPICS.map((t) => t.id)).toEqual(['javascript', 'react', 'laravel', 'mysql', 'rest-api', 'docker'])
    COVERAGE.forEach((c) => { if (c.topicId) expect(topicById(c.topicId)).toBeDefined() })
    expect(COVERAGE.filter((c) => !c.topicId).length).toBeGreaterThan(5)
  })
  TOPICS.forEach((t) => {
    describe(t.name, () => {
      it('has every required theory section', () => {
        const th = t.theory
        for (const k of ['definition', 'purpose', 'working', 'architecture', 'internals'] as const) expect(th[k].length).toBeGreaterThan(40)
        for (const k of ['realWorld', 'advantages', 'disadvantages', 'limitations'] as const) expect(th[k].length).toBeGreaterThanOrEqual(2)
        expect(t.mistakes.length).toBeGreaterThanOrEqual(4)
        expect(t.bestPractices.length).toBeGreaterThanOrEqual(4)
        expect(t.related.length).toBeGreaterThanOrEqual(2)
        expect(t.whyHowWhen.why && t.whyHowWhen.how && t.whyHowWhen.when).toBeTruthy()
        expect(t.scene.nodes.length).toBeGreaterThanOrEqual(5)
      })
      it('has the three answer levels with sensible lengths', () => {
        const w = (s: string) => s.split(/\s+/).length
        expect(w(t.answers.s30)).toBeLessThan(60)
        expect(w(t.answers.m2)).toBeGreaterThan(70)
        expect(w(t.answers.detailed)).toBeGreaterThan(w(t.answers.m2) - 20)
      })
      it('has questions for all nine levels with unique ids', () => {
        expect(new Set(t.questions.map((q) => q.level))).toEqual(new Set(LEVELS))
        expect(new Set(t.questions.map((q) => q.id)).size).toBe(t.questions.length)
        t.questions.forEach((q) => { expect(q.points.length).toBeGreaterThanOrEqual(3); expect(q.ideal.length).toBeGreaterThan(40); expect(q.followUp).toMatch(/\?$/) })
      })
      it('has a demo with commands, debugging, output notes and a practical exercise', () => {
        expect(t.demo.commands.length).toBeGreaterThanOrEqual(3)
        expect(t.demo.debug.length).toBeGreaterThanOrEqual(1)
        expect(t.demo.outputNotes.length).toBeGreaterThan(0)
        expect(t.demo.practice.task.length).toBeGreaterThan(20)
      })
      it('never marks a destructive command as runnable', () => {
        ;[...t.demo.commands, ...t.demo.debug].forEach((c) => { if (c.destructive) { expect(c.run).toBeUndefined(); expect(c.warning).toBeTruthy() } })
      })
    })
  })
})

describe('demos: written expected output equals REAL execution output', () => {
  TOPICS.forEach((t) => {
    ;[...t.demo.commands, ...t.demo.debug].forEach((c) => {
      if (!c.run) return
      if (c.run.kind === 'js' && /fetch\(/.test(c.run.code)) return // real network call: output verified in the browser test, not here
      it(`${t.name}: ${c.cmd.slice(0, 50)}`, async () => {
        if (c.run!.kind === 'js') expect((await runJsLikeSandbox(c.run!.code)).join('\n')).toBe(c.expected)
        else if (c.run!.kind === 'sql') expect(runSqlDemo(c.run!.sql).lines.join('\n')).toBe(c.expected)
      })
    })
  })
})

describe('practice exercises accept correct solutions only', () => {
  const sol: Record<string, { good: string; bad: string }> = {
    javascript: { good: 'const makeAdder = (n) => (x) => x + n\nconsole.log(makeAdder(5)(10))\nconsole.log(makeAdder(1)(1))', bad: 'const makeAdder = (n) => (x) => x\nconsole.log(makeAdder(5)(10))\nconsole.log(makeAdder(1)(1))' },
    'rest-api': { good: "const statusClass = (c) => (c >= 500 ? 'server error' : c >= 400 ? 'client error' : 'success')\nconsole.log(statusClass(200))\nconsole.log(statusClass(404))\nconsole.log(statusClass(503))", bad: "const statusClass = () => 'success'\nconsole.log(statusClass(200))\nconsole.log(statusClass(404))\nconsole.log(statusClass(503))" },
  }
  Object.entries(sol).forEach(([id, s]) => it(`${id}: JS runner check`, async () => {
    const r = topicById(id)!.demo.practice.runner!
    expect(r.check(await runJsLikeSandbox(s.good))).toBe(true)
    expect(r.check(await runJsLikeSandbox(s.bad))).toBe(false)
    expect(r.check(await runJsLikeSandbox(r.starter).catch(() => []))).toBe(false)
  }))
  it('mysql: SQL runner check', () => {
    const r = topicById('mysql')!.demo.practice.runner!
    expect(r.check(runSqlDemo("SELECT COUNT(*) FROM fees WHERE status = 'paid';").lines)).toBe(true)
    expect(r.check(runSqlDemo("SELECT COUNT(*) FROM fees WHERE status = 'pending';").lines)).toBe(true)
    expect(r.check(runSqlDemo('SELECT COUNT(*) FROM fees;').lines)).toBe(false)
    expect(r.check(runSqlDemo('SELECT ').lines)).toBe(false)
  })
  it('terminal-only topics are self-attested, not auto-verified', () => {
    expect(topicById('laravel')!.demo.practice.runner).toBeUndefined()
    expect(topicById('docker')!.demo.practice.runner).toBeUndefined()
    expect(topicById('react')!.demo.practice.runner).toBeUndefined()
  })
})

describe('answer evaluator', () => {
  const all = TOPICS.flatMap((t) => t.questions.map((q) => ({ t, q })))
  it('the ideal answer of every question satisfies all of its own scoring points', () => {
    const bad = all.filter(({ q }) => evaluateAnswer(q, q.ideal).missed.length > 0).map(({ q }) => `${q.id}: ${evaluateAnswer(q, q.ideal).missed.map((m) => m.label).join(', ')}`)
    expect(bad).toEqual([])
  })
  it('every ideal answer scores at least 6/10', () => {
    const low = all.filter(({ q }) => evaluateAnswer(q, q.ideal).score < 6).map(({ q }) => `${q.id}=${evaluateAnswer(q, q.ideal).score}`)
    expect(low).toEqual([])
  })
  it('scores an empty answer 0 and caps very short answers', () => {
    const q = all[0].q
    expect(evaluateAnswer(q, '').score).toBe(0)
    expect(evaluateAnswer(q, '   ').score).toBe(0)
    expect(evaluateAnswer(q, 'closure scope').score).toBeLessThanOrEqual(3)
  })
  it('a long, well-structured but irrelevant answer cannot score above 5', () => {
    const filler = 'First, I would think about this carefully because it is important. For example, in a real project the trade-off depends on many things, so then we measure. However, finally the team decides when it makes sense. '.repeat(4)
    const e = evaluateAnswer(all[0].q, filler)
    expect(e.score).toBeLessThanOrEqual(5)
    expect(e.accuracy).toBeLessThan(4)
  })
  it('reports missing points with explanations and picks a relevant follow-up', () => {
    const q = topicById('javascript')!.questions.find((x) => x.id === 'js-5')!
    const e = evaluateAnswer(q, 'JavaScript is single threaded and uses a call stack with a queue.')
    expect(e.missed.length).toBeGreaterThan(0)
    e.missed.forEach((m) => expect(m.explain.length).toBeGreaterThan(5))
    expect(e.followUp.length).toBeGreaterThan(5)
    expect(e.score).toBeLessThan(10)
  })
  it('a thoughtful answer scores higher than a bare keyword list', () => {
    const q = topicById('mysql')!.questions.find((x) => x.id === 'my-5')!
    const keywords = evaluateAnswer(q, 'index b-tree faster write storage where join')
    const thoughtful = evaluateAnswer(q, 'An index is a B-tree that makes lookups faster because MySQL can avoid a full table scan. The trade-off is that every write has to update the index and it uses storage, so I index columns used in WHERE and JOIN, for example a foreign key.')
    expect(thoughtful.score).toBeGreaterThan(keywords.score)
  })
  it('teach-back is passable with a good explanation of each topic (detailed answer text)', () => {
    TOPICS.forEach((t) => {
      const e = evaluateAnswer({ points: t.teachback.points, followUp: '' }, t.answers.detailed)
      expect(e.hit.length, t.name).toBeGreaterThanOrEqual(3)
    })
  })
})

describe('Interview Ready criteria', () => {
  const t = topicById('mysql')!
  const doneCmds = Object.fromEntries([...t.demo.commands.map((_, i) => [`iv:mysql:${i}`, true]), ...t.demo.debug.map((_, i) => [`iv:mysql:debug:${i}`, true])])
  const attempts = Object.fromEntries(['my-1', 'my-3', 'my-5', 'my-7', 'my-12'].map((id) => [id, 7]))
  const full = { theory: true, attempts, teachback: 7, practiceSelf: false }

  it('is not ready from a fresh start', () => {
    const r = readiness(t, EMPTY_PROGRESS, {}, {})
    expect(r.ready).toBe(false)
    expect(r.pct).toBe(0)
  })
  it('is ready only when all five criteria are met (auto-verified practical for SQL)', () => {
    const r = readiness(t, full, doneCmds, { 'iv:mysql': true })
    expect(r.ready).toBe(true)
    expect(r.practicalMode).toBe('auto-verified')
  })
  it.each([
    ['theory', { ...full, theory: false }, doneCmds, { 'iv:mysql': true }],
    ['demo', full, { ...doneCmds, 'iv:mysql:0': false }, { 'iv:mysql': true }],
    ['questions', { ...full, attempts: { 'my-1': 9 } }, doneCmds, { 'iv:mysql': true }],
    ['explain', { ...full, teachback: 5 }, doneCmds, { 'iv:mysql': true }],
    ['practical', full, doneCmds, {}],
  ])('missing %s blocks Interview Ready', (id, p, c, pr) => {
    const r = readiness(t, p, c as Record<string, boolean>, pr as Record<string, boolean>)
    expect(r.ready).toBe(false)
    expect(r.criteria.find((x) => x.id === (id === 'questions' ? 'questions' : id))!.done).toBe(false)
  })
  it('needs enough attempts spread over several levels, not one level repeated', () => {
    const sameLevel = Object.fromEntries(['my-1', 'my-2'].map((id) => [id, 9]))
    expect(readiness(t, { ...full, attempts: sameLevel }, doneCmds, {}).criteria.find((c) => c.id === 'questions')!.done).toBe(false)
    expect(Object.keys(attempts).length).toBe(MIN_ATTEMPTS)
  })
  it('terminal-only topics need the self-attestation and are labelled self-attested', () => {
    const d = topicById('docker')!
    const cmds = Object.fromEntries([...d.demo.commands.map((_, i) => [`iv:docker:${i}`, true]), ...d.demo.debug.map((_, i) => [`iv:docker:debug:${i}`, true])])
    const att = Object.fromEntries(['dk-1', 'dk-3', 'dk-5', 'dk-7', 'dk-9'].map((id) => [id, 7]))
    const without = readiness(d, { theory: true, attempts: att, teachback: 8, practiceSelf: false }, cmds, {})
    const withIt = readiness(d, { theory: true, attempts: att, teachback: 8, practiceSelf: true }, cmds, {})
    expect(without.ready).toBe(false)
    expect(withIt.ready).toBe(true)
    expect(withIt.practicalMode).toBe('self-attested')
    expect(withIt.criteria.find((c) => c.id === 'practical')!.label).toMatch(/self-attested/)
  })
})

describe('project interview kits', () => {
  it('exist for all 8 real-world projects with the ten required sections and a script', () => {
    PROJECTS.forEach((p) => {
      const kit = buildKit(p.id)!
      expect(kit, p.id).not.toBeNull()
      expect(kit.sections.map((s) => s.title)).toEqual(['Project architecture', 'Why this technology was selected', 'Database design', 'Authentication and RBAC', 'API design', 'Security decisions', 'Performance optimization', 'Testing strategy', 'Deployment and troubleshooting', 'Real development challenges (typical for this project type)'])
      kit.sections.forEach((s) => expect(s.points.length).toBeGreaterThan(0))
      expect(kit.erdSql).toContain('CREATE TABLE')
    })
    expect(buildKit('nope')).toBeNull()
  })
  it('the walkthrough script never claims experience and tells the learner to stay truthful', () => {
    PROJECTS.forEach((p) => {
      const s = buildKit(p.id)!.script
      expect(s).toMatch(/only say what is true/i)
      expect(s).toMatch(/learning project/i)
      expect(s).not.toMatch(/\bI (have )?(deployed|worked|shipped)\b.*(production|client)\b(?!.*\[)/i)
      expect(s).toContain('[')
    })
  })
})

describe('integration with Technology Radar', () => {
  it('radar ids that map to a topic exist in the watchlist', () => {
    TOPICS.forEach((t) => { if (t.radarId) expect(WATCHLIST.some((w) => w.id === t.radarId), t.name).toBe(true) })
    expect(topicForRadar('react')?.id).toBe('react')
    expect(topicForRadar('docker')?.id).toBe('docker')
    expect(topicForRadar('rust')).toBeUndefined()
  })
})

describe('shared flags (two command lists on one page)', () => {
  it('writes from different components never overwrite each other', () => {
    const m = new Map<string, string>()
    ;(globalThis as unknown as { localStorage: unknown }).localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }
    mergeFlag('cmdDone', 'iv:js:0', true)   // list A
    mergeFlag('cmdDone', 'iv:js:debug:0', true) // list B, created before A wrote
    mergeFlag('cmdDone', 'iv:js:1', true)   // list A again
    expect(JSON.parse(m.get('dm.cmdDone')!)).toEqual({ 'iv:js:0': true, 'iv:js:debug:0': true, 'iv:js:1': true })
    mergeFlag('cmdDone', 'iv:js:0', false)
    expect(JSON.parse(m.get('dm.cmdDone')!)['iv:js:0']).toBe(false)
  })
})
