import type { FlowMode } from '../../lib/sequence'

export interface SceneNode {
  id: string; title: string; color: string
  purpose: string   // one line: what is it for
  working: string   // Hinglish: how it actually works
  code: string      // related code / config / command
  lang: string
  fails?: string    // optional: what happens when this component fails
}

export interface Scene { id: string; title: string; mode: FlowMode; caption: string; nodes: SceneNode[] }

// What a command can do inside the browser. Anything without `run` is copy-only (terminal).
export type RunSpec = { kind: 'js'; code: string; timeoutMs?: number } | { kind: 'sql'; sql: string } | { kind: 'http' }

export interface Command {
  cmd: string
  purpose: string
  expected: string          // what a successful run looks like
  run?: RunSpec             // safe in-browser execution
  runLabel?: string         // what the Run button really does
  destructive?: boolean     // never auto-run; copy only
  warning?: string
}

export interface CodeExample { title: string; lang: string; code: string; note?: string }

export interface Practice {
  task: string
  expected: string
  hint: string
  runner?: { kind: 'js' | 'sql'; starter: string; check: (lines: string[]) => boolean }
}

export interface LessonDef {
  id: string; title: string; summary: string; minutes: number
  intro: string                                  // Hinglish
  steps: { title: string; body: string }[]
  stepNodes?: number[]                           // for each step, the scene node it explains (highlighted in the live preview)
  example: { title: string; text: string }
  codeExamples: CodeExample[]
  commands: Command[]
  scene: Scene
  practice: Practice
}

export interface ModuleDef { id: string; title: string; desc: string; lessons: LessonDef[] }
export interface CourseDef { id: string; title: string; desc: string; modules: ModuleDef[]; planned: string[] }
