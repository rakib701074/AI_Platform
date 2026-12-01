import type { Scene } from '../learning/courseTypes'
import type { Bi } from '../../lib/i18n'

export type { Bi }
export type HtmlLevel = 'Beginner' | 'Intermediate' | 'Advanced'

export interface TheorySection { title: Bi; body: Bi; code?: { lang: string; code: string; caption?: Bi } }
export interface Term { term: string; en: string; hi: string }
export interface Mistake { problem: Bi; fix: Bi }
export interface ShowStep { title: Bi; doIt: Bi; code: string; expected: Bi }
export interface QuizQ { q: Bi; options: Bi[]; answer: number; why: Bi }

// A practical task check. `test` receives the learner's HTML parsed by the browser's own parser (DOMParser).
// Checks inspect STRUCTURE only: they never run the learner's scripts and cannot judge visual design.
export interface Check { id: string; label: Bi; hint: Bi; test: (doc: Document, source: string) => boolean }

// A scene whose texts exist in both languages. Converted to the shared Scene type for the 3D view.
export interface SceneNodeBi { id: string; title: string; color: string; purpose: Bi; working: Bi; fails: Bi; code: string; lang: string }
export interface SceneBi { id: string; title: string; mode: Scene['mode']; caption: Bi; nodes: SceneNodeBi[] }

export interface HtmlLesson {
  id: string
  title: Bi
  level: HtmlLevel
  minutes: number
  summary: Bi
  objectives: Bi[]
  prerequisites: string[]                // lesson ids inside this module
  roadmapTopic?: string                  // exact roadmap topic name this lesson fulfils
  theory: { sections: TheorySection[]; terms: Term[]; mistakes: Mistake[]; practices: Bi[]; notes: { label: string; text: Bi }[] }
  visual: { demoHtml: string; caption: Bi; scene?: SceneBi }
  showMe: { steps: ShowStep[]; troubleshooting: Mistake[] }
  practice: { task: Bi; starter: string; solution: string; checks: Check[] }
  quiz: QuizQ[]
}
