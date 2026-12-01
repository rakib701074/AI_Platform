// Global learning language. "hi" means Hinglish (simple Hindi + English); technical terms, code, commands and API names always stay English.
export type Lang = 'en' | 'hi'
export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'hi', label: 'Hinglish', short: 'HI' },
]
export const DEFAULT_LANG: Lang = 'en'
export type Bi = { en: string; hi: string }

export const normalizeLang = (v: unknown): Lang => (v === 'hi' || v === 'en' ? v : DEFAULT_LANG)
export const pick = (lang: Lang, t: Bi) => t[lang]
