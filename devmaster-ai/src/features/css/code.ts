import type { CssLesson, CssSource } from './types'

export const cssCodeKey = (s: CssSource) => JSON.stringify({ html: s.html, css: s.css })
export const cssStarter = (l: CssLesson): CssSource => ({ html: l.practice.starterHtml, css: l.practice.starterCss })
export function parseCssCode(code: string | undefined): CssSource | null {
  try { const o = JSON.parse(code ?? ''); return typeof o?.html === 'string' && typeof o?.css === 'string' ? { html: o.html, css: o.css } : null } catch { return null }
}