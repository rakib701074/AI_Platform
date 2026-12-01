import type { Bi, HtmlLevel, Mistake, QuizQ, SceneBi, Term, TheorySection } from '../html/types'

export type { Bi, HtmlLevel, Mistake, QuizQ, SceneBi, Term, TheorySection }

// What a task check can look at. It is built around the learner's own HTML + CSS rendered by the real browser engine
// (a same-origin iframe with scripts disabled), so every value below is a browser-computed value, not a text match.
export interface CssCtx {
  doc: Document
  win: Window
  frame: HTMLIFrameElement
  $: (selector: string) => Element | null
  $$: (selector: string) => Element[]
  cs: (target: string | Element | null, property: string) => string      // getComputedStyle(...).getPropertyValue
  cp: (target: string | Element | null, pseudo: string, property: string) => string  // computed style of a pseudo-element, e.g. '::before'
  rules: () => CSSRule[]                                                   // every rule of the learner's stylesheet, media/container/supports rules flattened
  rect: (target: string | Element | null) => DOMRect | null
  at: <T>(viewportWidth: number, fn: () => T) => T                       // evaluate at another viewport width, then restore
}

export interface CssCheck { id: string; label: Bi; hint: Bi; test: (c: CssCtx) => boolean }

export interface CssShowStep { title: Bi; doIt: Bi; html: string; css: string; expected: Bi }

// Which interactive visual the 3D WORKING tab shows. 'process' lessons also use a 3D scene.
export type CssVisualKind = 'process' | 'selector' | 'cascade' | 'boxmodel' | 'flex' | 'grid' | 'responsive' | 'positioning' | 'animation' | 'inspector'

export interface CssLesson {
  id: string
  title: Bi
  level: HtmlLevel
  minutes: number
  summary: Bi
  objectives: Bi[]
  prerequisites: string[]
  roadmapTopic?: string                  // exact roadmap topic name; the topic completes when ALL lessons naming it are complete
  theory: { sections: TheorySection[]; terms: Term[]; mistakes: Mistake[]; practices: Bi[]; notes: { label: string; text: Bi }[] }
  visual: { kind: CssVisualKind; demoHtml: string; demoCss: string; caption: Bi; scene?: SceneBi; inspect?: string[] }
  showMe: { steps: CssShowStep[]; troubleshooting: Mistake[] }
  practice: { task: Bi; starterHtml: string; starterCss: string; solutionHtml: string; solutionCss: string; checks: CssCheck[] }
  quiz: QuizQ[]
}

// Test fixtures (used only by the browser self-test): other valid solutions and deliberate failures.
export interface CssSource { html: string; css: string }
export interface CssFixture {
  alternatives: { name: string; apply: (s: CssSource) => CssSource }[]          // different valid solutions: must still pass every check
  mutations: { name: string; apply: (s: CssSource) => CssSource; breaks: string[] }[] // deliberate failures: must fail the listed checks
}
