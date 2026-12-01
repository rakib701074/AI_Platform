import type { CssFixture, CssSource } from '../types'

// Helpers for building fixtures.
export const cssRep = (from: string | RegExp, to: string) => (s: CssSource): CssSource => {
  const css = s.css.replace(from, to)
  if (css === s.css) throw new Error(`fixture does not change the CSS: ${String(from)}`)
  return { ...s, css }
}
export const htmlRep = (from: string | RegExp, to: string) => (s: CssSource): CssSource => {
  const html = s.html.replace(from, to)
  if (html === s.html) throw new Error(`fixture does not change the HTML: ${String(from)}`)
  return { ...s, html }
}
export const setCss = (css: string) => (s: CssSource): CssSource => ({ ...s, css })
export const addCss = (extra: string) => (s: CssSource): CssSource => ({ ...s, css: s.css + '\n' + extra })

export const F1: Record<string, CssFixture> = {
  'css-basics': {
    alternatives: [
      { name: 'rem units, longhands, px line-height', apply: setCss('.card { background-color: #e0e7ff; padding: 1.5rem; border-radius: 1rem; }\n.card h1 { color: #1d4ed8; }\n.card p { color: #475569; line-height: 26px; }') },
      { name: 'padding per side, named colours', apply: setCss('.card { background: lavender; padding-top: 20px; padding-right: 20px; padding-bottom: 20px; padding-left: 20px; border-radius: 10px; }\n.card h1 { color: navy; }\n.card p { color: slategray; line-height: 1.5; }') },
    ],
    mutations: [
      { name: 'no background', apply: cssRep('  background: #eef2ff;\n', ''), breaks: ['bg'] },
      { name: 'white background', apply: cssRep('background: #eef2ff', 'background: #ffffff'), breaks: ['bg'] },
      { name: 'padding too small', apply: cssRep('padding: 24px', 'padding: 8px'), breaks: ['padding'] },
      { name: 'padding only top and bottom', apply: cssRep('padding: 24px', 'padding: 24px 0'), breaks: ['padding'] },
      { name: 'radius too small', apply: cssRep('border-radius: 12px', 'border-radius: 4px'), breaks: ['radius'] },
      { name: 'same colour for h1 and p', apply: cssRep('color: #1e3a8a', 'color: #334155'), breaks: ['colors'] },
      { name: 'tight line-height', apply: cssRep('line-height: 1.6', 'line-height: 1.2'), breaks: ['leading'] },
    ],
  },
  'selectors-specificity': {
    alternatives: [
      { name: '#menu a.active and ul.list', apply: setCss('#menu .link { color: gray; }\n#menu a.active { color: crimson; font-weight: bold; }\nul.list li:first-child { color: green; }\nul.list li:nth-child(2n) { background: #cbd5e1; }') },
      { name: 'equal specificity, later wins', apply: setCss('#menu .link { color: gray; }\n#menu .active { color: #dc143c; font-weight: 800; }\n.list > li:first-child { color: #15803d; }\n.list > li:nth-child(even) { background: #fef08a; }') },
    ],
    mutations: [
      { name: 'weaker selector loses', apply: cssRep('#menu .link.active', '.link.active'), breaks: ['active-red'] },
      { name: '!important instead of specificity', apply: cssRep('#menu .link.active { color: crimson;', '.link.active { color: crimson !important;'), breaks: ['no-important'] },
      { name: 'no bold', apply: cssRep(' font-weight: 700;', ''), breaks: ['active-bold'] },
      { name: 'original rule deleted', apply: cssRep('#menu .link { color: gray; }\n', ''), breaks: ['others-gray'] },
      { name: 'first item rule removed', apply: cssRep('.list li:first-child { color: green; }\n', ''), breaks: ['first'] },
      { name: 'odd instead of even', apply: cssRep(':nth-child(even)', ':nth-child(odd)'), breaks: ['even'] },
      { name: 'every item striped', apply: cssRep('.list li:nth-child(even)', '.list li'), breaks: ['even'] },
    ],
  },
  'cascade-inheritance': {
    alternatives: [
      { name: 'font shorthand and currentColor', apply: setCss('.post { color: #064e3b; font: 20px/1.7 Georgia, serif; }\n.post a { color: currentColor; }\n.post .note { color: #b45309; }') },
      { name: 'rem sizes and unset', apply: setCss('.post { color: #1e293b; font-size: 1.25rem; line-height: 1.55; }\n.post a { color: unset; }\n.post p.note { color: #be123c; }') },
    ],
    mutations: [
      { name: 'link left blue', apply: cssRep('.post a { color: inherit; }\n', ''), breaks: ['link'] },
      { name: 'colour not set on parent', apply: cssRep('.post { color: #14532d;', '.post {'), breaks: ['color'] },
      { name: 'tight line-height', apply: cssRep('line-height: 1.6', 'line-height: 1.2'), breaks: ['leading'] },
      { name: 'font too small', apply: cssRep('font-size: 18px', 'font-size: 14px'), breaks: ['size'] },
      { name: 'note has no own colour', apply: cssRep('.post .note { color: #9a3412; }', ''), breaks: ['note'] },
      { name: 'size only on p, not inherited from parent', apply: cssRep('font-size: 18px;', 'font-size: 14px;'), breaks: ['size'] },
    ],
  },
}
