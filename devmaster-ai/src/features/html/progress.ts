import type { HtmlLesson, QuizQ } from './types'

export const PASS_PCT = 70

export interface LessonProgress {
  code?: string               // the learner's last editor content
  practicePassed?: boolean    // every task check passed on the learner's own code (set once)
  solutionViewed?: boolean    // the reference solution was revealed
  quizBest?: number           // best quiz score, 0..100
  quizAttempts?: number
  completedAt?: string
}
export type ProgressMap = Record<string, LessonProgress>
export type Status = 'not-started' | 'in-progress' | 'completed'

export const quizPct = (answers: (number | null)[], quiz: QuizQ[]) =>
  quiz.length ? Math.round((answers.filter((a, i) => a === quiz[i].answer).length / quiz.length) * 100) : 0

export const quizPassed = (p?: LessonProgress) => (p?.quizBest ?? 0) >= PASS_PCT

// A lesson is complete only when the practical task was really passed AND the quiz was passed. Opening a lesson counts for nothing.
export const isComplete = (p?: LessonProgress) => !!p?.practicePassed && quizPassed(p)

// `starter` is the exact string stored as `code` before the learner changes anything.
export function statusFor(starter: string, p?: LessonProgress): Status {
  if (isComplete(p)) return 'completed'
  const edited = !!p?.code && p.code !== starter
  return edited || p?.practicePassed || (p?.quizAttempts ?? 0) > 0 ? 'in-progress' : 'not-started'
}
export const statusOf = (l: HtmlLesson, p?: LessonProgress): Status => statusFor(l.practice.starter, p)

export function moduleProgress(lessons: { id: string }[], map: ProgressMap) {
  const done = lessons.filter((l) => isComplete(map[l.id])).length
  return { done, total: lessons.length, pct: lessons.length ? Math.round((done / lessons.length) * 100) : 0 }
}

export interface CheckResult { id: string; passed: boolean }
export function runChecks(l: HtmlLesson, doc: Document, source: string): CheckResult[] {
  return l.practice.checks.map((c) => { let passed = false; try { passed = !!c.test(doc, source) } catch { passed = false } return { id: c.id, passed } })
}
export const allPassed = (r: CheckResult[]) => r.length > 0 && r.every((x) => x.passed)
