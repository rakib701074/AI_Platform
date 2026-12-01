import type { Scene } from '../learning/courseTypes'
import type { Lang } from '../../lib/i18n'
import type { Bi, SceneBi } from './types'

export const B = (en: string, hi: string): Bi => ({ en, hi })

export const toScene = (s: SceneBi, lang: Lang): Scene => ({
  id: s.id, title: s.title, mode: s.mode, caption: s.caption[lang],
  nodes: s.nodes.map((n) => ({ id: n.id, title: n.title, color: n.color, purpose: n.purpose[lang], working: n.working[lang], fails: n.fails[lang], code: n.code, lang: n.lang })),
})

// ---- check helpers (all run on a Document produced by DOMParser) --------------------------------
export const text = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim()
export const count = (doc: Document, sel: string) => doc.querySelectorAll(sel).length

// A form control counts as labelled when a <label for=id> points at it, or it sits inside a <label>, or has aria-label/aria-labelledby.
export function hasLabel(doc: Document, el: Element): boolean {
  const id = el.getAttribute('id')
  if (id && [...doc.querySelectorAll('label')].some((l) => l.getAttribute('for') === id && text(l))) return true
  if (el.closest('label') && text(el.closest('label'))) return true
  return !!(el.getAttribute('aria-label')?.trim() || el.getAttribute('aria-labelledby')?.trim())
}

// Heading levels must never jump down by more than one (h1 -> h3 is a skipped level).
export function headingsInOrder(doc: Document): boolean {
  const levels = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]))
  if (!levels.length) return false
  return levels.every((l, i) => i === 0 || l <= levels[i - 1] + 1)
}

export const attr = (el: Element | null | undefined, name: string) => (el?.getAttribute(name) ?? '').trim()

export function jsonLd(doc: Document): unknown[] {
  return [...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => {
    try { return [JSON.parse(s.textContent ?? '')] } catch { return [] }
  })
}
