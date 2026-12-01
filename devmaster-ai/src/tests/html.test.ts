import { describe, expect, it } from 'vitest'
import { JSDOM } from 'jsdom'
import { HTML_LESSONS, htmlLessonById } from '../features/html/content'
import { buildDomModel, scanStartTags, type DomModel } from '../features/html/domModel'
import { allPassed, isComplete, moduleProgress, PASS_PCT, quizPct, runChecks, statusOf, type LessonProgress } from '../features/html/progress'
import { toScene } from '../features/html/helpers'
import type { HtmlLesson } from '../features/html/types'

// jsdom uses the same spec-based HTML parser model as browsers. It never runs scripts here (runScripts is off by default).
const docOf = (s: string) => new JSDOM(s).window.document
const model = (s: string): DomModel => buildDomModel(docOf(s), s)

// Collect every {en, hi} pair anywhere in a lesson.
function bilingual(o: unknown, out: { en: string; hi: string }[] = []) {
  if (Array.isArray(o)) o.forEach((x) => bilingual(x, out))
  else if (o && typeof o === 'object') {
    const r = o as Record<string, unknown>
    if (typeof r.en === 'string' && typeof r.hi === 'string') out.push({ en: r.en, hi: r.hi })
    else Object.values(r).forEach((x) => { if (typeof x !== 'function') bilingual(x, out) })
  }
  return out
}

describe('HTML module: structure', () => {
  it('has 8 lessons, unique ids, Beginner -> Advanced order and valid prerequisites', () => {
    expect(HTML_LESSONS.map((l) => l.id)).toEqual(['how-html-works', 'elements-attributes', 'semantic-structure', 'forms', 'tables', 'accessibility', 'seo-and-head', 'html5-features'])
    const rank = { Beginner: 0, Intermediate: 1, Advanced: 2 }
    HTML_LESSONS.forEach((l, i) => {
      if (i) expect(rank[l.level], l.id).toBeGreaterThanOrEqual(rank[HTML_LESSONS[i - 1].level])
      for (const p of l.prerequisites) expect(HTML_LESSONS.findIndex((x) => x.id === p), `${l.id} -> ${p}`).toBeLessThan(i)
    })
    expect(new Set(HTML_LESSONS.map((l) => l.level))).toEqual(new Set(['Beginner', 'Intermediate', 'Advanced']))
  })
  it('covers the requested subjects', () => {
    const ids = HTML_LESSONS.map((l) => l.id).join(' ')
    for (const s of ['semantic', 'forms', 'tables', 'accessibility', 'seo', 'html5']) expect(ids).toContain(s)
  })
  it('every lesson has complete content in every part', () => {
    for (const l of HTML_LESSONS) {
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
      expect(l.minutes).toBeGreaterThan(5)
    }
  })
  it('every English / Hinglish pair is filled in and Hinglish is not a copy of English prose', () => {
    for (const l of HTML_LESSONS) {
      const pairs = bilingual(l)
      expect(pairs.length, l.id).toBeGreaterThan(40)
      for (const p of pairs) { expect(p.en.trim().length, l.id).toBeGreaterThan(0); expect(p.hi.trim().length, l.id).toBeGreaterThan(0) }
      const prose = pairs.filter((p) => p.en.length > 60 && !p.en.trim().startsWith('<')) // code-only hints are identical on purpose
      expect(prose.length, l.id).toBeGreaterThan(5)
      for (const p of prose) expect(p.hi, l.id).not.toBe(p.en)
    }
  })
  it('quizzes are well formed with the correct answer in range and not always the first option', () => {
    const positions = new Set<number>()
    for (const l of HTML_LESSONS) for (const q of l.quiz) {
      expect(q.options.length, l.id).toBeGreaterThanOrEqual(3)
      expect(q.answer).toBeGreaterThanOrEqual(0); expect(q.answer).toBeLessThan(q.options.length)
      expect(q.why.en.length).toBeGreaterThan(10)
      positions.add(q.answer)
    }
    expect(positions.size).toBeGreaterThan(1)
  })
  it('lookup works', () => { expect(htmlLessonById('forms')?.roadmapTopic).toBe('Forms & Validation'); expect(htmlLessonById('nope')).toBeUndefined() })
})

describe('HTML module: practical tasks are real checks', () => {
  for (const l of HTML_LESSONS) {
    describe(l.id, () => {
      it('the reference solution passes every check', () => {
        const r = runChecks(l, docOf(l.practice.solution), l.practice.solution)
        expect(r.filter((x) => !x.passed).map((x) => x.id)).toEqual([])
        expect(allPassed(r)).toBe(true)
      })
      it('the starter code fails at least one check (so the task is not pre-completed)', () => {
        const r = runChecks(l, docOf(l.practice.starter), l.practice.starter)
        expect(allPassed(r)).toBe(false)
      })
      it('an almost-empty page passes none of the checks (no vacuous checks)', () => {
        const src = '<p>hello</p>'
        const r = runChecks(l, docOf(src), src)
        expect(r.filter((x) => x.passed).map((x) => x.id)).toEqual([])
      })
      it('check ids are unique and each has a hint in both languages', () => {
        expect(new Set(l.practice.checks.map((c) => c.id)).size).toBe(l.practice.checks.length)
        for (const c of l.practice.checks) { expect(c.hint.en.length).toBeGreaterThan(5); expect(c.hint.hi.length).toBeGreaterThan(5) }
      })
      it('every Show-me step code and the demo parse to real elements', () => {
        for (const code of [l.visual.demoHtml, ...l.showMe.steps.map((s) => s.code)]) {
          const m = model(code)
          expect(m.explicit, code.slice(0, 40)).toBeGreaterThan(0)
        }
      })
    })
  }
  it('each check can fail on its own: removing a key part of the solution breaks it', () => {
    // Spot-check mutations that must each be caught by the matching check.
    const run = (id: string, mutate: (s: string) => string, checkId: string) => {
      const l = htmlLessonById(id) as HtmlLesson
      const src = mutate(l.practice.solution)
      expect(src).not.toBe(l.practice.solution)
      const r = runChecks(l, docOf(src), src)
      expect(r.find((x) => x.id === checkId)?.passed, `${id}/${checkId}`).toBe(false)
    }
    run('how-html-works', (s) => s.replace('<!doctype html>', ''), 'doctype')
    run('how-html-works', (s) => s.replace(' lang="en"', ''), 'lang')
    run('elements-attributes', (s) => s.replace(' rel="noopener noreferrer"', ''), 'link')
    run('elements-attributes', (s) => s.replace(' alt="Purple banner saying HTML"', ' alt=""'), 'img')
    run('semantic-structure', (s) => s.replace('<h2>', '<h4>').replace('</h2>', '</h4>'), 'order')
    run('semantic-structure', (s) => s.replace('<main>', '<div>').replace('</main>', '</div>'), 'main')
    run('forms', (s) => s.replace('method="post"', 'method="get"'), 'post')
    run('forms', (s) => s.replace(' minlength="8"', ''), 'password')
    run('forms', (s) => s.replace('<label for="email">Email</label>', ''), 'labels')
    run('tables', (s) => s.replace(/<caption>.*<\/caption>/, ''), 'caption')
    run('tables', (s) => s.replace(' colspan="2"', ''), 'colspan')
    run('accessibility', (s) => s.replace('<button type="button">Buy now</button>', '<div onclick="x()">Buy now</div>'), 'button')
    run('accessibility', (s) => s.replace('price list', 'click here'), 'link')
    run('seo-and-head', (s) => s.replace('"@type":"Organization",', ''), 'jsonld')
    run('seo-and-head', (s) => s.replace('"url":"https://example.com/"}', '"url":"https://example.com/",}'), 'jsonld')
    run('seo-and-head', (s) => s.replace('https://example.com/">\n  <meta property', 'example.com/">\n  <meta property'), 'canonical')
    run('html5-features', (s) => s.replace(/<track[^>]*>/, ''), 'video')
    run('html5-features', (s) => s.replace('loading="lazy"', ''), 'lazy')
  })
  it('a check that throws counts as failed instead of crashing', () => {
    const fake = { practice: { checks: [{ id: 'x', test: () => { throw new Error('boom') } }] } } as unknown as HtmlLesson
    expect(runChecks(fake, docOf(''), '')).toEqual([{ id: 'x', passed: false }])
  })
})

describe('DOM model: uses the real parser and maps to source', () => {
  it('shows html, head and body as implied for a bare snippet', () => {
    const src = '<h1>Hi</h1><p>a <a href="/x">b</a></p>'
    const m = model(src)
    const el = m.nodes.filter((n) => n.kind === 'element')
    expect(el.map((n) => n.name)).toEqual(['html', 'head', 'body', 'h1', 'p', 'a'])
    expect(el.filter((n) => n.implied).map((n) => n.name)).toEqual(['html', 'head', 'body'])
    const a = el.find((n) => n.name === 'a')!
    expect(src.slice(...a.range!)).toBe('<a href="/x">')
    expect(a.attrs).toEqual([{ name: 'href', value: '/x' }])
    expect(m.implied).toBe(3); expect(m.explicit).toBe(3)
  })
  it('marks an inserted tbody as implied and nests rows inside it', () => {
    const m = model('<table><tr><td>x</td></tr></table>')
    const tb = m.nodes.find((n) => n.name === 'tbody')!
    expect(tb.implied).toBe(true)
    const tr = m.nodes.find((n) => n.name === 'tr')!
    expect(tr.parent).toBe(tb.id)
    expect(tr.implied).toBe(false)
  })
  it('treats a fully written document as having no implied html/head/body', () => {
    const src = '<!doctype html><!-- note --><html lang=en><head><title>T</title></head><body><p>x</p></body></html>'
    const m = model(src)
    expect(m.implied).toBe(0)
    expect(m.nodes.map((n) => n.kind)).toContain('doctype')
    expect(m.nodes.find((n) => n.kind === 'comment')?.text).toBe('note')
    expect(src.slice(...m.nodes.find((n) => n.kind === 'element' && n.name === 'html')!.range!)).toBe('<html lang=en>')
  })
  it('does not mistake script contents or quoted ">" for tags', () => {
    expect(scanStartTags('<script>if (a<b) { x = "<p>" }</script><p>x</p>').map((t) => t.name)).toEqual(['script', 'p'])
    const src = '<a title="x>y" href="/">t</a>'
    const [t] = scanStartTags(src)
    expect(src.slice(t.start, t.end)).toBe(src.slice(0, src.indexOf('>', src.indexOf('href')) + 1))
    expect(scanStartTags('<!-- <p> --><p>a</p>').map((t) => t.name)).toEqual(['p'])
  })
  it('flags void elements and skips whitespace-only text', () => {
    const m = model('<p>a<br>b</p>\n\n<img src="x" alt="y">')
    expect(m.nodes.find((n) => n.name === 'br')!.isVoid).toBe(true)
    expect(m.nodes.find((n) => n.name === 'img')!.isVoid).toBe(true)
    expect(m.nodes.filter((n) => n.kind === 'text').map((n) => n.text)).toEqual(['a', 'b'])
  })
  it('is in document order with consistent depth, parent and child counts', () => {
    const m = model('<ul><li>a</li><li>b <em>c</em></li></ul>')
    for (const n of m.nodes) {
      if (n.parent === null) { expect(n.depth).toBe(0); continue }
      expect(n.parent).toBeLessThan(n.id)
      expect(n.depth).toBe(m.nodes[n.parent].depth + 1)
    }
    for (const n of m.nodes) expect(m.nodes.filter((c) => c.parent === n.id).length).toBe(n.childCount)
  })
  it('every lesson demo maps every written tag to an element (source and tree stay in sync)', () => {
    for (const l of HTML_LESSONS) {
      const src = l.visual.demoHtml
      const m = buildDomModel(docOf(src), src)
      expect(m.explicit, l.id).toBe(scanStartTags(src).length)
      for (const n of m.nodes.filter((x) => x.kind === 'element' && x.range)) expect(src.slice(n.range![0], n.range![0] + n.name.length + 1).toLowerCase(), `${l.id} ${n.name}`).toBe('<' + n.name)
    }
  })
  it('the first lesson demo really teaches parser repair: html, head and body are implied', () => {
    const m = model(HTML_LESSONS[0].visual.demoHtml)
    expect(m.nodes.filter((n) => n.implied).map((n) => n.name)).toEqual(['html', 'head', 'body'])
  })
  it('the tables demo teaches the implied tbody', () => {
    expect(model(htmlLessonById('tables')!.visual.demoHtml).nodes.some((n) => n.name === 'tbody' && n.implied)).toBe(true)
  })
})

describe('progress rules: completion needs real work', () => {
  const l = HTML_LESSONS[0]
  const p = (x: LessonProgress) => x
  it('opening a lesson changes nothing', () => {
    expect(statusOf(l, undefined)).toBe('not-started')
    expect(statusOf(l, p({}))).toBe('not-started')
    expect(statusOf(l, p({ code: l.practice.starter }))).toBe('not-started')
  })
  it('editing code or taking the quiz is in progress, not completed', () => {
    expect(statusOf(l, p({ code: l.practice.starter + ' ' }))).toBe('in-progress')
    expect(statusOf(l, p({ quizAttempts: 1, quizBest: 100 }))).toBe('in-progress')
    expect(statusOf(l, p({ practicePassed: true }))).toBe('in-progress')
  })
  it('completion requires BOTH the passed task and a passing quiz', () => {
    expect(isComplete(p({ practicePassed: true, quizBest: PASS_PCT - 1 }))).toBe(false)
    expect(isComplete(p({ practicePassed: false, quizBest: 100 }))).toBe(false)
    expect(isComplete(p({ practicePassed: true, quizBest: PASS_PCT }))).toBe(true)
    expect(statusOf(l, p({ practicePassed: true, quizBest: 100 }))).toBe('completed')
  })
  it('scores the quiz and the pass mark works for 4 questions', () => {
    const q = l.quiz
    const right = q.map((x) => x.answer)
    expect(quizPct(right, q)).toBe(100)
    expect(quizPct([right[0], right[1], right[2], null], q)).toBe(75)
    expect(quizPct([right[0], right[1], null, null], q)).toBe(50)
    expect(quizPct([], q)).toBe(0)
    expect(75).toBeGreaterThanOrEqual(PASS_PCT); expect(50).toBeLessThan(PASS_PCT)
  })
  it('module progress counts only completed lessons', () => {
    const map = { [HTML_LESSONS[0].id]: { practicePassed: true, quizBest: 100 }, [HTML_LESSONS[1].id]: { practicePassed: true, quizBest: 40 }, [HTML_LESSONS[2].id]: { quizBest: 100 } }
    expect(moduleProgress(HTML_LESSONS, map)).toEqual({ done: 1, total: 8, pct: 13 })
    expect(moduleProgress(HTML_LESSONS, {}).done).toBe(0)
  })
})

describe('3D / visual scenes', () => {
  const withScene = HTML_LESSONS.filter((l) => l.visual.scene)
  it('lessons 1, 4, 6 and 7 have a process scene; each node explains purpose, working and failure in both languages', () => {
    expect(withScene.map((l) => l.id)).toEqual(['how-html-works', 'forms', 'accessibility', 'seo-and-head'])
    for (const l of withScene) for (const lang of ['en', 'hi'] as const) {
      const s = toScene(l.visual.scene!, lang)
      expect(s.nodes.length, l.id).toBeGreaterThanOrEqual(4)
      for (const n of s.nodes) { expect(n.purpose.length).toBeGreaterThan(10); expect(n.working.length).toBeGreaterThan(20); expect(n.fails?.length).toBeGreaterThan(10); expect(n.code.length).toBeGreaterThan(2) }
    }
  })
  it('the parsing pipeline is bytes, decoder, tokenizer, tree builder, DOM, layout, paint in that order', () => {
    expect(toScene(HTML_LESSONS[0].visual.scene!, 'en').nodes.map((n) => n.title)).toEqual(['Bytes', 'Decoder', 'Tokenizer', 'Tree builder', 'DOM', 'Style + layout', 'Paint'])
  })
  it('the SEO scene does not promise rankings', () => {
    const s = htmlLessonById('seo-and-head')!
    const txt = JSON.stringify([s.summary, s.objectives, s.theory, s.visual, s.showMe]).toLowerCase() // quiz questions may mention the idea in order to reject it
    expect(txt).not.toMatch(/guarantee(s|d)? (a )?(top|first|#1)|rank (first|#1) (guaranteed|for sure)|will rank/)
    expect(txt).toContain('not guaranteed')
  })
})
