import type { Lang } from '../../lib/i18n'
import type { DomNode } from './domModel'

export const tagLabel = (n: DomNode): string => {
  if (n.kind === 'element') return `<${n.name}>`
  if (n.kind === 'document') return 'the document'
  if (n.kind === 'doctype') return `<!doctype ${n.name}>`
  if (n.kind === 'comment') return 'a comment'
  return 'text'
}

// One sentence describing what the parser did when it created `n`. Used for the step-by-step animation.
export function explainStep(n: DomNode, parent: DomNode | null, lang: Lang): string {
  const inside = parent ? (lang === 'hi' ? `${tagLabel(parent)} ke andar` : `inside ${tagLabel(parent)}`) : ''
  switch (n.kind) {
    case 'document': return lang === 'hi' ? 'Parser ek khaali Document se shuru karta hai.' : 'The parser starts with an empty Document.'
    case 'doctype': return lang === 'hi' ? 'Doctype padha: browser standards mode chunta hai.' : 'Read the doctype: the browser picks standards mode.'
    case 'comment': return lang === 'hi' ? `Comment node banaya ${inside}. Ye page par nahi dikhta.` : `Created a comment node ${inside}. It is not displayed.`
    case 'text': return lang === 'hi' ? `Text node "${n.text}" jodi ${inside}.` : `Added the text "${n.text}" ${inside}.`
    default: {
      const note = n.implied
        ? (lang === 'hi' ? ' Ye aapke source mein nahi tha: parser ne khud jodi.' : ' This was not in your source: the parser added it.')
        : (n.isVoid ? (lang === 'hi' ? ' Void element: iska closing tag nahi hota.' : ' It is a void element: no closing tag.') : '')
      return (lang === 'hi' ? `${tagLabel(n)} element banaya ${inside}.` : `Created ${tagLabel(n)} ${inside}.`) + note
    }
  }
}
