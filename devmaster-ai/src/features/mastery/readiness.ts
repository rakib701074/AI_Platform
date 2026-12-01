import type { TopicDef, TopicProgress } from './types'

export const EMPTY_PROGRESS: TopicProgress = { theory: false, attempts: {}, teachback: null, practiceSelf: false }

export const MIN_ATTEMPTS = 5
export const MIN_LEVELS = 3
export const TEACHBACK_PASS = 6

export interface Criterion { id: string; label: string; done: boolean; detail: string }

export interface Readiness {
  criteria: Criterion[]
  ready: boolean
  pct: number
  practicalMode: 'auto-verified' | 'self-attested'
}

/**
 * Interview Ready needs all five criteria. `cmdDone` / `practiceDone` are the same localStorage maps the Learn lessons use,
 * so a runnable command counts only after it was really run and a terminal command only after the learner ticks it.
 */
export function readiness(t: TopicDef, p: TopicProgress, cmdDone: Record<string, boolean>, practiceDone: Record<string, boolean>): Readiness {
  const demoKey = (suffix: string, i: number) => `iv:${t.id}${suffix}:${i}`
  const cmds = t.demo.commands.map((_, i) => !!cmdDone[demoKey('', i)])
  const dbg = t.demo.debug.map((_, i) => !!cmdDone[demoKey(':debug', i)])
  const demoDone = [...cmds, ...dbg].every(Boolean)
  const demoCount = [...cmds, ...dbg].filter(Boolean).length
  const total = cmds.length + dbg.length

  const ids = Object.keys(p.attempts)
  const levels = new Set(ids.map((id) => t.questions.find((q) => q.id === id)?.level).filter(Boolean))
  const attemptsOk = ids.length >= MIN_ATTEMPTS && levels.size >= MIN_LEVELS

  const auto = !!t.demo.practice.runner
  const practiceOk = auto ? !!practiceDone[`iv:${t.id}`] : p.practiceSelf

  const criteria: Criterion[] = [
    { id: 'theory', label: 'Theory completed', done: p.theory, detail: 'Read the theory and tick "I have read the theory".' },
    { id: 'demo', label: 'Practical demo completed', done: demoDone && total > 0, detail: `${demoCount}/${total} demo steps done (run or tick each step).` },
    { id: 'questions', label: 'Interview questions attempted', done: attemptsOk, detail: `${ids.length}/${MIN_ATTEMPTS} questions across ${levels.size}/${MIN_LEVELS} levels.` },
    { id: 'explain', label: 'Can explain the topic', done: p.teachback !== null && p.teachback >= TEACHBACK_PASS, detail: p.teachback === null ? 'Write the teach-back explanation and score at least 6/10.' : `Best teach-back score ${p.teachback}/10 (need ${TEACHBACK_PASS}).` },
    { id: 'practical', label: auto ? 'Practical knowledge verified (auto-checked)' : 'Practical knowledge verified (self-attested)', done: practiceOk, detail: auto ? 'Pass the coding exercise: the output is checked automatically.' : 'This exercise needs your own terminal, so it cannot be auto-checked. Tick it only after you really did it.' },
  ]
  const done = criteria.filter((c) => c.done).length
  return { criteria, ready: done === criteria.length, pct: Math.round((done / criteria.length) * 100), practicalMode: auto ? 'auto-verified' : 'self-attested' }
}
