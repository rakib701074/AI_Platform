import type { CodeExample, Command, Practice, Scene } from '../learning/courseTypes'

export const LEVELS = ['Beginner', 'Fresher', '1-3 Years', 'Senior', 'Architect / System Design', 'Scenario', 'Coding & Debugging', 'SQL & API', 'Security'] as const
export type Level = (typeof LEVELS)[number]

/** One concept an answer should contain. `any` are case-insensitive regex sources; one match counts as a hit. */
export interface QPoint { label: string; any: string[]; explain: string; followUp?: string }

export interface Question {
  id: string
  level: Level
  q: string
  ideal: string
  points: QPoint[]
  followUp: string
}

export interface Answers { s30: string; m2: string; detailed: string }

export interface TopicDef {
  id: string
  name: string
  tagline: string
  radarId?: string                // matching Technology Radar entry, if any
  theory: {
    definition: string; purpose: string; working: string
    realWorld: string[]; advantages: string[]; disadvantages: string[]; limitations: string[]
    architecture: string; internals: string
  }
  answers: Answers
  whyHowWhen: { why: string; how: string; when: string }
  mistakes: string[]
  bestPractices: string[]
  related: { name: string; compare: string }[]
  scene: Scene
  demo: {
    intro: string
    sandbox: 'browser' | 'terminal'   // what can really run here
    code: CodeExample[]
    commands: Command[]
    outputNotes: string[]             // explains what the real output means
    debug: Command[]                  // broken-code examples
    practice: Practice
  }
  questions: Question[]
  teachback: { prompt: string; points: QPoint[] }
}

export interface Evaluation {
  score: number                        // 0..10
  accuracy: number; clarity: number; practical: number
  hit: QPoint[]; missed: QPoint[]
  followUp: string
  notes: string[]
}

export interface TopicProgress {
  theory: boolean
  attempts: Record<string, number>     // question id -> best score
  teachback: number | null
  practiceSelf: boolean
}
