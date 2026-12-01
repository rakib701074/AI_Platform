// Local, rule-based answer evaluation. This is NOT an AI model and it cannot verify that the learner has real experience.
// It checks whether the answer contains the expected concepts, is reasonably structured, and shows practical thinking.
import type { Evaluation, QPoint, Question } from './types'

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean)
const test = (p: QPoint, text: string) => p.any.some((r) => new RegExp(r, 'i').test(text))

const STRUCTURE = /\b(because|so that|therefore|hence|first|then|finally|for example|for instance|as a result|this means|which is why|in order to|however|but)\b/gi
const PRACTICAL = /\b(for example|for instance|e\.g\.|such as|in production|in a project|real[- ]world|trade-?off|use case|when (?:you|we|to)|if (?:the|you)|depends on|instead of|rather than|at scale|performance|security)\b/gi

export function evaluateAnswer(q: Pick<Question, 'points' | 'followUp'>, answer: string): Evaluation {
  const text = answer.trim()
  const w = words(text).length
  if (!text) return { score: 0, accuracy: 0, clarity: 0, practical: 0, hit: [], missed: q.points, followUp: q.followUp, notes: ['No answer given.'] }

  const hit = q.points.filter((p) => test(p, text))
  const missed = q.points.filter((p) => !test(p, text))
  const accuracy = Math.round((hit.length / q.points.length) * 10)

  const connectors = (text.match(STRUCTURE) ?? []).length
  const sentences = text.split(/[.!?\n]+/).filter((s) => s.trim().length > 3).length
  let clarity = 0
  clarity += w >= 15 ? 3 : w >= 8 ? 1 : 0
  clarity += w >= 30 ? 2 : 0
  clarity += sentences >= 2 ? 2 : 0
  clarity += Math.min(3, connectors)
  clarity = Math.min(10, clarity)

  const examples = (text.match(PRACTICAL) ?? []).length
  const practical = Math.min(10, examples * 3 + (/\d/.test(text) ? 1 : 0))

  let score = Math.round(0.6 * accuracy + 0.2 * clarity + 0.2 * practical)
  const notes: string[] = []
  if (accuracy < 4) { score = Math.min(score, 5); notes.push('Few expected concepts found, so the score is capped at 5/10 however well it is written.') }
  if (w < 8) { score = Math.min(score, 3); notes.push('Answer is very short. Explain what, why and when.') }
  if (hit.length === q.points.length && examples === 0) notes.push('Concepts are covered; add a real example or a trade-off to show practical understanding.')
  if (hit.length > 0 && connectors === 0 && w > 15) notes.push('Use connecting words (because, so that, for example) to explain WHY and HOW, not only WHAT.')
  notes.push('Rule-based check of concepts and structure. It can be fooled by keyword stuffing and cannot verify real experience.')

  const next = missed.find((m) => m.followUp)
  return { score: Math.max(0, Math.min(10, score)), accuracy, clarity, practical, hit, missed, followUp: next?.followUp ?? q.followUp, notes }
}
