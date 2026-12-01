// Rule-based idea understanding (Hinglish + English). This is NOT an AI model: every decision lists the keywords that triggered it.
import { TEMPLATES } from './templates'

export interface Flags { multiTenant: boolean; payments: boolean; realtime: boolean; ai: boolean; mobile: boolean; offline: boolean }
export interface Analysis {
  templateId: string
  confidence: 'high' | 'medium' | 'low'
  matched: string[]
  features: string[]
  flags: Flags
  evidence: Record<keyof Flags, string[]>
}

const FLAG_WORDS: Record<keyof Flags, string[]> = {
  multiTenant: ['multiple branch', 'multi-branch', 'multi branch', 'branches', 'saas', 'tenant', 'multiple schools', 'white-label', 'white label', 'franchise', 'multiple companies', 'multi-vendor'],
  payments: ['payment', 'billing', 'checkout', 'invoice', 'upi', 'razorpay', 'stripe', 'subscription', 'fees', 'paisa'],
  realtime: ['real-time', 'realtime', 'live ', 'chat', 'notification', 'tracking', 'kitchen display'],
  ai: [' ai ', 'ai-', 'chatbot', 'llm', 'rag', 'gpt', 'machine learning', 'agent'],
  mobile: ['mobile', 'android', 'ios', 'app store', 'play store', 'flutter', 'react native'],
  offline: ['offline', 'without internet', 'internet band', 'no internet'],
}

const MARKERS = /\b(?:jisme|jismein|jis me|jiske saath|with|including|having|includes|containing|that has|which has|jaise)\b/i
const FILLER = /\b(?:hon|ho|hai|hain|chahiye|honi|hona|should have|should|must|needed|required|bhi|etc|wagairah|wagera)\b/gi

export function extractFeatures(idea: string): string[] {
  const m = idea.match(MARKERS)
  const tail = m ? idea.slice(m.index! + m[0].length) : ''
  if (!tail) return []
  return [...new Set(
    tail.replace(/[.!?]+$/, '').split(/,|\baur\b|\band\b|\bor\b|&|;/i)
      .map((x) => x.replace(FILLER, ' ').replace(/\s+/g, ' ').trim().toLowerCase())
      .filter((x) => x.length > 2 && x.split(' ').length <= 5),
  )].slice(0, 10)
}

export function analyzeIdea(idea: string): Analysis {
  const text = ` ${idea.toLowerCase()} `
  const scored = TEMPLATES.map((t) => {
    const hits = t.keywords.filter((k) => text.includes(k))
    return { id: t.id, hits, score: hits.reduce((s, k) => s + (k.length > 6 ? 2 : 1), 0) }
  }).sort((a, b) => b.score - a.score)
  const top = scored[0]
  const second = scored[1]
  const confidence: Analysis['confidence'] = top.score === 0 ? 'low' : top.score >= 3 && top.score > (second?.score ?? 0) ? 'high' : 'medium'
  const evidence = {} as Record<keyof Flags, string[]>
  const flags = {} as Flags
  for (const k of Object.keys(FLAG_WORDS) as (keyof Flags)[]) {
    evidence[k] = FLAG_WORDS[k].filter((w) => text.includes(w)).map((w) => w.trim())
    flags[k] = evidence[k].length > 0
  }
  return { templateId: top.score === 0 ? 'saas' : top.id, confidence, matched: top.hits, features: extractFeatures(idea), flags, evidence }
}
