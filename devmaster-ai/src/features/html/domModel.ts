// Turns HTML text into a flat, creation-ordered list of DOM nodes using the BROWSER'S OWN parser (DOMParser).
// Nothing is simulated: the tree is exactly what the browser built. We only add a mapping back to the source text so the
// editor can highlight the start tag that created each element, and we flag elements the parser created on its own
// (html, head, body, tbody...) because they have no start tag in the source.

export type DomKind = 'document' | 'doctype' | 'element' | 'text' | 'comment'

export interface DomNode {
  id: number
  kind: DomKind
  name: string                       // tag name, "#text", "#comment", doctype name or "#document"
  attrs: { name: string; value: string }[]
  text: string                       // text / comment content (trimmed, shortened)
  depth: number
  parent: number | null
  childCount: number
  range: [number, number] | null     // [start, end) of the start tag in the source; null when implied or not an element
  implied: boolean                   // created by the parser, not written in the source
  isVoid: boolean
}

export interface DomModel { nodes: DomNode[]; explicit: number; implied: number }

export const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const RAW_TEXT = new Set(['script', 'style', 'textarea', 'title'])

export interface StartTag { name: string; start: number; end: number }

// Finds the start tags in the source text, in order, skipping comments, doctype, end tags and raw-text contents.
export function scanStartTags(src: string): StartTag[] {
  const out: StartTag[] = []
  let i = 0
  while (i < src.length) {
    if (src[i] !== '<') { i++; continue }
    if (src.startsWith('<!--', i)) { const e = src.indexOf('-->', i + 4); i = e < 0 ? src.length : e + 3; continue }
    if (src[i + 1] === '!' || src[i + 1] === '?' || src[i + 1] === '/') { const e = src.indexOf('>', i + 2); i = e < 0 ? src.length : e + 1; continue }
    const m = /^<([a-zA-Z][^\s/>]*)/.exec(src.slice(i, i + 80))
    if (!m) { i++; continue }
    const name = m[1].toLowerCase()
    let j = i + m[0].length
    let quote = ''
    while (j < src.length) {
      const c = src[j]
      if (quote) { if (c === quote) quote = '' } else if (c === '"' || c === "'") quote = c
      else if (c === '>') break
      j++
    }
    const end = Math.min(j + 1, src.length)
    out.push({ name, start: i, end })
    i = end
    if (RAW_TEXT.has(name) && !/\/\s*>$/.test(src.slice(out[out.length - 1].start, end))) {
      const close = src.toLowerCase().indexOf('</' + name, i)
      i = close < 0 ? src.length : close
    }
  }
  return out
}

const clip = (s: string, n = 60) => { const t = s.replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t }

export function parseHtml(source: string): Document {
  return new DOMParser().parseFromString(source, 'text/html')
}

// `doc` is a parsed document (from parseHtml in the browser, or jsdom in tests).
export function buildDomModel(doc: Document, source: string): DomModel {
  const tags = scanStartTags(source)
  let cursor = 0
  const nodes: DomNode[] = []
  const push = (n: Omit<DomNode, 'id'>) => { nodes.push({ ...n, id: nodes.length }); return nodes.length - 1 }

  const walk = (node: Node, parent: number | null, depth: number) => {
    const t = node.nodeType
    let me: number | null = null
    if (t === 9) me = push({ kind: 'document', name: '#document', attrs: [], text: '', depth, parent, childCount: 0, range: null, implied: false, isVoid: false })
    else if (t === 10) me = push({ kind: 'doctype', name: (node as DocumentType).name || 'html', attrs: [], text: '', depth, parent, childCount: 0, range: null, implied: false, isVoid: false })
    else if (t === 8) me = push({ kind: 'comment', name: '#comment', attrs: [], text: clip(node.textContent ?? ''), depth, parent, childCount: 0, range: null, implied: false, isVoid: false })
    else if (t === 3) {
      if (!(node.textContent ?? '').trim()) return                      // whitespace-only text is not shown
      me = push({ kind: 'text', name: '#text', attrs: [], text: clip(node.textContent ?? ''), depth, parent, childCount: 0, range: null, implied: false, isVoid: false })
    } else if (t === 1) {
      const el = node as Element
      const name = el.localName.toLowerCase()
      const hit = tags[cursor]?.name === name ? tags[cursor] : undefined
      if (hit) cursor++
      me = push({ kind: 'element', name, attrs: [...el.attributes].map((a) => ({ name: a.name, value: a.value })), text: '', depth, parent, childCount: 0, range: hit ? [hit.start, hit.end] : null, implied: !hit, isVoid: VOID.has(name) })
    } else return
    if (parent !== null) nodes[parent].childCount++
    node.childNodes.forEach((c) => walk(c, me, depth + 1))
  }
  walk(doc, null, 0)
  const els = nodes.filter((n) => n.kind === 'element')
  return { nodes, explicit: els.filter((n) => !n.implied).length, implied: els.filter((n) => n.implied).length }
}
