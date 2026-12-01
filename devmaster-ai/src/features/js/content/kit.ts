import type { Bi, HtmlLevel, JsFixture, JsLesson, JsMocks, JsSource, JsVisual } from '../types'

// Compact authoring format. Every user-facing text is a pair [English, Hinglish]. Code, identifiers, commands and API names stay English.
export type P = [string, string]
const b = ([en, hi]: P): Bi => ({ en, hi })

export interface Def {
  id: string; level: HtmlLevel; min: number; topic?: string; pre?: string[]
  title: P; summary: P; obj: P[]
  sec: { t: P; b: P; code?: string }[]
  terms: [string, string, string][]             // [term, English, Hinglish]
  mist: [P, P][]                                // [problem, fix]
  prac: P[]
  notes: [string, P][]                          // [label, text]
  visual: JsVisual
  show: { t: P; d: P; js: string; html?: string; e: P }[]
  trouble: [P, P][]
  task: P
  starter: Partial<JsSource>; solution: Partial<JsSource>
  checks: { id: string; l: P; h: P; t: string }[]
  settle?: number; mocks?: JsMocks; modules?: boolean
  examples?: { name: string; js: string; html?: string; css?: string }[]
  quiz: [P, P[], number, P][]                   // [question, options, correct index, why]
  alts?: { name: string; js?: string; html?: string; css?: string }[]
  bad?: { name: string; js?: string; html?: string; css?: string; breaks: string[] }[]
}

const full = (s: Partial<JsSource>): JsSource => ({ html: s.html ?? '', css: s.css ?? '', js: s.js ?? '' })

export function mk(d: Def): { lesson: JsLesson; fixture: JsFixture } {
  const lesson: JsLesson = {
    id: d.id, title: b(d.title), level: d.level, minutes: d.min, summary: b(d.summary), objectives: d.obj.map(b), prerequisites: d.pre ?? [], roadmapTopic: d.topic,
    theory: {
      sections: d.sec.map((s) => ({ title: b(s.t), body: b(s.b), code: s.code ? { lang: 'js', code: s.code } : undefined })),
      terms: d.terms.map(([term, en, hi]) => ({ term, en, hi })),
      mistakes: d.mist.map(([p, f]) => ({ problem: b(p), fix: b(f) })),
      practices: d.prac.map(b),
      notes: d.notes.map(([label, text]) => ({ label, text: b(text) })),
    },
    visual: d.visual,
    showMe: { steps: d.show.map((s) => ({ title: b(s.t), doIt: b(s.d), js: s.js, html: s.html, expected: b(s.e) })), troubleshooting: d.trouble.map(([p, f]) => ({ problem: b(p), fix: b(f) })) },
    practice: { task: b(d.task), starter: full(d.starter), solution: full(d.solution), checks: d.checks.map((c) => ({ id: c.id, label: b(c.l), hint: b(c.h), test: c.t })), settleMs: d.settle, mocks: d.mocks, modules: d.modules },
    examples: d.examples,
    quiz: d.quiz.map(([q, o, a, w], qi) => {
      // Authored with the correct option first; rotate deterministically so the right answer is not always option 1.
      const n = o.length, shift = (qi + d.id.length) % n
      return { q: b(q), options: o.map((_, j) => b(o[(j - shift + n) % n])), answer: (a + shift) % n, why: b(w) }
    }),
  }
  return { lesson, fixture: { alternatives: d.alts ?? [], mutations: d.bad ?? [] } }
}

// Compact "process" visual: a short chain of stages the learner can click through in 3D. Every text is [English, Hinglish].
export type SceneNodeDef = [id: string, title: string, color: string, purpose: P, working: P, fails: P, code: string]
export function sc(id: string, title: string, caption: P, nodes: SceneNodeDef[]): JsVisual {
  return {
    kind: 'process', caption: b(caption),
    scene: { id, title, mode: 'oneway', caption: b(caption), nodes: nodes.map(([nid, t, color, purpose, working, fails, code]) => ({ id: nid, title: t, color, purpose: b(purpose), working: b(working), fails: b(fails), code, lang: 'js' })) },
  }
}

// Authoring shorthands. The correct quiz option is written FIRST; mk() rotates it.
export const r = String.raw
export const q = (question: P, opts: [P, P, P], why: P): Def['quiz'][number] => [question, opts, 0, why]
export const ck = (id: string, l: P, h: P, t: string): Def['checks'][number] => ({ id, l, h, t })
export const step = (t: P, d: P, js: string, e: P, html?: string): Def['show'][number] => ({ t, d, js, e, html })
