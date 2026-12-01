import type { Bi, HtmlLevel, Mistake, QuizQ, SceneBi, Term, TheorySection } from '../html/types'

export type { Bi, HtmlLevel, Mistake, QuizQ, SceneBi, Term, TheorySection }

// What a task check can look at. Checks are JavaScript SOURCE TEXT (the body of an async function receiving `t`) that is executed
// INSIDE the sandboxed frame, after the learner's own code has run. They therefore evaluate the learner's own program: its console
// output, its functions (called with several inputs), its DOM and its events. They never read the reference solution.
export interface JsCheck { id: string; label: Bi; hint: Bi; test: string }

export interface JsSource { html: string; css: string; js: string }

export interface JsShowStep { title: Bi; doIt: Bi; js: string; html?: string; expected: Bi }

// Test fixtures (used only by the browser self-test): other valid solutions and deliberate failures. A fixture replaces whole
// parts of the reference solution. Every check must be broken by at least one deliberate failure.
export interface JsFixture {
  alternatives: { name: string; html?: string; css?: string; js?: string }[]
  mutations: { name: string; html?: string; css?: string; js?: string; breaks: string[] }[]
}

// Test doubles that the sandbox exposes to the learner's code. There is NO real network in the sandbox: `fetch` is a mock server.
export interface JsMocks { fetch?: Record<string, { status?: number; body: unknown; delayMs?: number }>; fetchFails?: boolean }

// Interactive visual lab. Each lab is driven by data, and each one's prediction is compared with a REAL run in the sandbox.
export type JsVisual =
  | { kind: 'process'; scene: SceneBi; caption: Bi }
  | { kind: 'memory'; ops: string[]; caption: Bi }
  | { kind: 'stack'; tree: StackNode; caption: Bi }
  | { kind: 'eventloop'; steps: LoopStep[]; caption: Bi }
  | { kind: 'closure'; caption: Bi }
  | { kind: 'dom'; html: string; caption: Bi }
  | { kind: 'promise'; caption: Bi }
  | { kind: 'modules'; files: Record<string, string>; caption: Bi }

export interface StackNode { name: string; calls: StackNode[] }
export type LoopStep = { type: 'sync' | 'timeout' | 'promise' | 'microtask' | 'raf'; label: string; delay?: number }

export interface JsLesson {
  id: string
  title: Bi
  level: HtmlLevel
  minutes: number
  summary: Bi
  objectives: Bi[]
  prerequisites: string[]
  roadmapTopic?: string                  // exact roadmap topic name; the topic completes when ALL lessons naming it are complete
  theory: { sections: TheorySection[]; terms: Term[]; mistakes: Mistake[]; practices: Bi[]; notes: { label: string; text: Bi }[] }
  visual: JsVisual
  showMe: { steps: JsShowStep[]; troubleshooting: Mistake[] }
  practice: { task: Bi; starter: JsSource; solution: JsSource; checks: JsCheck[]; settleMs?: number; mocks?: JsMocks; modules?: boolean }
  examples?: { name: string; js: string; html?: string; css?: string }[]
  quiz: QuizQ[]
}
