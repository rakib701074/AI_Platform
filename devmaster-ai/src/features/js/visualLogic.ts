// Pure models behind the JavaScript labs. Each lab has two sides:
//   model(...)  : what the visual PREDICTS (our model of the language / browser)
//   code(...)   : real JavaScript that is then RUN in the sandbox, whose console output is the ground truth
// The self-test and unit tests compare the two. A mismatch means the visual is wrong, so the visual can never drift away from the runtime.
import type { LoopStep, StackNode } from './types'

// ---------- event loop ---------------------------------------------------------------------------------------------------
export const loopCode = (steps: LoopStep[]): string => steps.map((s) => {
  const log = `console.log(${JSON.stringify(s.label)})`
  switch (s.type) {
    case 'sync': return log
    case 'timeout': return `setTimeout(() => ${log}, ${s.delay ?? 0})`
    case 'promise': return `Promise.resolve().then(() => ${log})`
    case 'microtask': return `queueMicrotask(() => ${log})`
    default: return log
  }
}).join('\n')

export interface LoopEvent { phase: 'sync' | 'microtask' | 'macrotask'; label: string }
// Rules modelled: 1) all synchronous code runs first, 2) then every microtask (promise reactions, queueMicrotask) in FIFO order,
// 3) then macrotasks (timers) ordered by delay, equal delays in the order they were scheduled. Browsers clamp a 0ms timer to 1ms.
export function loopModel(steps: LoopStep[]): LoopEvent[] {
  const sync = steps.filter((s) => s.type === 'sync').map((s) => ({ phase: 'sync' as const, label: s.label }))
  const micro = steps.filter((s) => s.type === 'promise' || s.type === 'microtask').map((s) => ({ phase: 'microtask' as const, label: s.label }))
  const macro = steps.map((s, i) => ({ s, i })).filter((x) => x.s.type === 'timeout')
    .sort((a, b) => Math.max(1, a.s.delay ?? 0) - Math.max(1, b.s.delay ?? 0) || a.i - b.i)
    .map((x) => ({ phase: 'macrotask' as const, label: x.s.label }))
  return [...sync, ...micro, ...macro]
}

// ---------- call stack ---------------------------------------------------------------------------------------------------
export interface StackEvent { type: 'enter' | 'exit'; name: string; depth: number }
export function stackModel(root: StackNode): { events: StackEvent[]; maxDepth: number } {
  const events: StackEvent[] = []
  let max = 0
  const walk = (n: StackNode, d: number) => {
    max = Math.max(max, d)
    events.push({ type: 'enter', name: n.name, depth: d })
    n.calls.forEach((c) => walk(c, d + 1))
    events.push({ type: 'exit', name: n.name, depth: d })
  }
  walk(root, 1)
  return { events, maxDepth: max }
}
const uniqueNodes = (n: StackNode, seen = new Map<string, StackNode>()): Map<string, StackNode> => { if (!seen.has(n.name)) seen.set(n.name, n); n.calls.forEach((c) => uniqueNodes(c, seen)); return seen }
export function stackCode(root: StackNode): string {
  const fns = [...uniqueNodes(root).values()].map((n) =>
    `function ${n.name}() {\n  depth++; maxDepth = Math.max(maxDepth, depth)\n  console.log("enter ${n.name}")\n${n.calls.map((c) => `  ${c.name}()`).join('\n')}\n  console.log("exit ${n.name}")\n  depth--\n}`)
  return `let depth = 0, maxDepth = 0\n${fns.join('\n')}\n${root.name}()\nconsole.log("max depth " + maxDepth)`
}
export const stackLines = (root: StackNode) => { const m = stackModel(root); return [...m.events.map((e) => `${e.type} ${e.name}`), `max depth ${m.maxDepth}`] }

// ---------- variables, references and memory -----------------------------------------------------------------------------
// A tiny interpreter for a SAFE subset of statements, evaluated on real JS values so reference semantics are the engine's own.
// Supported: let|const NAME = EXPR | NAME = EXPR | NAME.prop = EXPR | NAME++ | NAME.prop++ | NAME += number
// EXPR: number | "string" | true | false | null | [EXPR,..] | {key: EXPR,..} | NAME | NAME.prop | {...NAME} | [...NAME]
type Val = unknown
export interface MemOpResult { op: string; vars: Record<string, string>; heap: { id: number; json: string }[]; note: string }
export class MemoryError extends Error {}

function parseExpr(src: string, env: Map<string, Val>): Val {
  const s = src.trim()
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s)
  if (/^"([^"\\]*)"$/.test(s)) return s.slice(1, -1)
  if (s === 'true') return true
  if (s === 'false') return false
  if (s === 'null') return null
  const spread = /^([[{])\s*\.\.\.([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?)\s*[\]}]$/.exec(s)
  if (spread) { const v = parseExpr(spread[2], env); return spread[1] === '[' ? [...(v as unknown[])] : { ...(v as object) } }
  // one binary operation between two simple operands, for example  a % b  or  total > 10
  const bin = /^([A-Za-z_][\w.]*|-?\d+(?:\.\d+)?)\s*(\*\*|===|!==|>=|<=|[-+*/%<>])\s*([A-Za-z_][\w.]*|-?\d+(?:\.\d+)?)$/.exec(s)
  if (bin) {
    const x = parseExpr(bin[1], env) as number, y = parseExpr(bin[3], env) as number
    switch (bin[2]) { case '+': return x + y; case '-': return x - y; case '*': return x * y; case '/': return x / y; case '%': return x % y; case '**': return x ** y; case '>': return x > y; case '<': return x < y; case '>=': return x >= y; case '<=': return x <= y; case '===': return x === y; default: return x !== y }
  }
  if (s.startsWith('[') && s.endsWith(']')) return splitTop(s.slice(1, -1)).filter(Boolean).map((p) => parseExpr(p, env))
  if (s.startsWith('{') && s.endsWith('}')) {
    const o: Record<string, Val> = {}
    for (const part of splitTop(s.slice(1, -1)).filter(Boolean)) {
      const m = /^([A-Za-z_]\w*)\s*:\s*([\s\S]+)$/.exec(part.trim())
      if (!m) throw new MemoryError(`Cannot read property "${part}"`)
      o[m[1]] = parseExpr(m[2], env)
    }
    return o
  }
  const mem = /^([A-Za-z_]\w*)\.([A-Za-z_]\w*)$/.exec(s)
  if (mem) return (lookup(mem[1], env) as Record<string, Val>)[mem[2]]
  if (/^[A-Za-z_]\w*$/.test(s)) return lookup(s, env)
  throw new MemoryError(`Unsupported expression: ${s}`)
}
function lookup(name: string, env: Map<string, Val>): Val { if (!env.has(name)) throw new MemoryError(`${name} is not defined`); return env.get(name) }
function splitTop(s: string): string[] {
  const out: string[] = []; let depth = 0, cur = '', q = false
  for (const ch of s) {
    if (ch === '"') q = !q
    if (!q && '[{'.includes(ch)) depth++
    if (!q && ']}'.includes(ch)) depth--
    if (ch === ',' && depth === 0 && !q) { out.push(cur); cur = '' } else cur += ch
  }
  out.push(cur); return out
}

export function memoryModel(ops: string[]): { steps: MemOpResult[]; finalJson: string } {
  const env = new Map<string, Val>()
  const ids = new Map<object, number>()
  const steps: MemOpResult[] = []
  const idOf = (o: object) => { if (!ids.has(o)) ids.set(o, ids.size + 1); return ids.get(o)! }
  const snapshot = (op: string, note: string) => {
    const vars: Record<string, string> = {}; const heap = new Map<number, string>()
    for (const [k, v] of env) { if (v !== null && typeof v === 'object') { const id = idOf(v); vars[k] = `-> #${id}`; heap.set(id, JSON.stringify(v)) } else vars[k] = JSON.stringify(v) }
    steps.push({ op, vars, heap: [...heap].map(([id, json]) => ({ id, json })), note })
  }
  for (const raw of ops) {
    const op = raw.trim().replace(/;$/, '')
    let m: RegExpExecArray | null
    if ((m = /^(?:let|const)\s+([A-Za-z_]\w*)\s*=\s*([\s\S]+)$/.exec(op))) { const v = parseExpr(m[2], env); env.set(m[1], v); snapshot(op, v !== null && typeof v === 'object' ? 'a new object is created on the heap; the variable holds a reference to it' : 'a primitive value is stored directly in the variable') }
    else if ((m = /^([A-Za-z_]\w*)\.([A-Za-z_]\w*)\s*=\s*([\s\S]+)$/.exec(op))) { (lookup(m[1], env) as Record<string, Val>)[m[2]] = parseExpr(m[3], env); snapshot(op, 'the object itself is changed: every variable that references it sees the change') }
    else if ((m = /^([A-Za-z_]\w*)\.([A-Za-z_]\w*)\+\+$/.exec(op))) { const o = lookup(m[1], env) as Record<string, number>; o[m[2]]++; snapshot(op, 'the object itself is changed') }
    else if ((m = /^([A-Za-z_]\w*)\+\+$/.exec(op))) { env.set(m[1], (lookup(m[1], env) as number) + 1); snapshot(op, 'only this variable changes: a number is copied by value') }
    else if ((m = /^([A-Za-z_]\w*)\s*\+=\s*([\s\S]+)$/.exec(op))) { env.set(m[1], (lookup(m[1], env) as number) + (parseExpr(m[2], env) as number)); snapshot(op, 'only this variable changes: numbers and strings are copied by value') }
    else if ((m = /^([A-Za-z_]\w*)\s*=\s*([\s\S]+)$/.exec(op))) { const v = parseExpr(m[2], env); env.set(m[1], v); snapshot(op, v !== null && typeof v === 'object' ? 'the variable now references the same (or a new) object' : 'the variable now holds a copy of the value') }
    else throw new MemoryError(`Unsupported statement: ${op}`)
  }
  return { steps, finalJson: JSON.stringify(Object.fromEntries(env)) }
}
export const memoryCode = (ops: string[]): string => {
  const names = [...new Set(ops.map((o) => /^(?:let|const)\s+([A-Za-z_]\w*)/.exec(o.trim())?.[1]).filter(Boolean))]
  // wrapped in a function so a variable called top, name or length cannot collide with a browser global
  return `(function () {\n${ops.map((o) => (o.trim().endsWith(';') ? o.trim() : o.trim() + ';')).join('\n')}\nconsole.log(JSON.stringify({ ${names.join(', ')} }))\n})()`
}

// ---------- closures -----------------------------------------------------------------------------------------------------
// ops: "make a" | "call a" | "reset a". Each counter made by makeCounter() owns a private count in its own scope.
export const closureCode = (ops: string[]): string =>
  `function makeCounter() {\n  let count = 0\n  return { next: () => ++count, reset: () => { count = 0 } }\n}\n` +
  ops.map((o) => { const [verb, n] = o.split(' '); return verb === 'make' ? `const ${n} = makeCounter()` : verb === 'call' ? `console.log("${n}: " + ${n}.next())` : `${n}.reset()` }).join('\n')
export function closureModel(ops: string[]): { lines: string[]; scopes: Record<string, number>[] } {
  const scopes: Record<string, number>[] = []; const state: Record<string, number> = {}; const lines: string[] = []
  for (const o of ops) {
    const [verb, n] = o.split(' ')
    if (verb === 'make') state[n] = 0
    else if (verb === 'call') { state[n] = (state[n] ?? 0) + 1; lines.push(`${n}: ${state[n]}`) }
    else state[n] = 0
    scopes.push({ ...state })
  }
  return { lines, scopes }
}

// ---------- DOM events ---------------------------------------------------------------------------------------------------
export interface DomPath { ids: string[] }   // outermost ancestor first ... target last; every element needs an id
export const domCode = (path: string[], stopAt?: string): string =>
  path.map((id) => `document.getElementById("${id}").addEventListener("click", (e) => console.log("capture:${id}"), true)\ndocument.getElementById("${id}").addEventListener("click", (e) => { console.log("bubble:${id}")${stopAt === id ? '; e.stopPropagation()' : ''} })`).join('\n') +
  `\ndocument.getElementById("${path[path.length - 1]}").click()`
// Capture goes down to the target, the target runs, then the event bubbles up (unless stopPropagation is called).
export function domModel(path: string[], stopAt?: string): string[] {
  const out: string[] = []
  path.slice(0, -1).forEach((id) => out.push(`capture:${id}`))
  const target = path[path.length - 1]
  out.push(`capture:${target}`, `bubble:${target}`)
  if (stopAt === target) return out
  for (let i = path.length - 2; i >= 0; i--) { out.push(`bubble:${path[i]}`); if (stopAt === path[i]) break }
  return out
}
export function pathFromHtml(html: string, targetId: string): string[] {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html')
  const ids: string[] = []
  for (let e: Element | null = doc.getElementById(targetId); e && e !== doc.body; e = e.parentElement) if (e.id) ids.unshift(e.id)
  return ids
}

// ---------- promises -----------------------------------------------------------------------------------------------------
export type Link = { kind: 'then' | 'thenThrow' | 'catch' | 'finally'; label: string }
export const promiseCode = (start: 'resolve' | 'reject', chain: Link[]): string =>
  `Promise.${start}(${start === 'resolve' ? '"start"' : 'new Error("start")'})\n` + chain.map((l) =>
    l.kind === 'then' ? `  .then(() => console.log(${JSON.stringify(l.label)}))` :
    l.kind === 'thenThrow' ? `  .then(() => { console.log(${JSON.stringify(l.label)}); throw new Error("x") })` :
    l.kind === 'catch' ? `  .catch(() => console.log(${JSON.stringify(l.label)}))` : `  .finally(() => console.log(${JSON.stringify(l.label)}))`).join('\n')
export interface LinkState { label: string; ran: boolean; state: 'fulfilled' | 'rejected' }
export function promiseModel(start: 'resolve' | 'reject', chain: Link[]): { order: string[]; states: LinkState[] } {
  let ok = start === 'resolve'; const order: string[] = []; const states: LinkState[] = []
  for (const l of chain) {
    let ran = false
    if (l.kind === 'then') { if (ok) { ran = true; order.push(l.label) } }
    else if (l.kind === 'thenThrow') { if (ok) { ran = true; order.push(l.label); ok = false } }
    else if (l.kind === 'catch') { if (!ok) { ran = true; order.push(l.label); ok = true } }
    else { ran = true; order.push(l.label) }
    states.push({ label: l.label, ran, state: ok ? 'fulfilled' : 'rejected' })
  }
  return { order, states }
}

// ---------- modules ------------------------------------------------------------------------------------------------------
export function modulesModel(files: Record<string, string>): string[] {
  const order: string[] = []; const seen = new Set<string>()
  const visit = (name: string) => {
    if (seen.has(name)) return
    seen.add(name)
    const deps = [...(files[name] ?? '').matchAll(/(?:from|import)\s*["']\.\/([A-Za-z0-9_-]+\.js)["']/g)].map((m) => m[1])
    deps.forEach(visit)
    order.push(name)
  }
  visit('main.js'); return order
}
export const modulesSource = (files: Record<string, string>) => Object.entries(files).map(([n, c]) => `//// file: ${n}\n${c}`).join('\n')
export const modulesLines = (files: Record<string, string>) => modulesModel(files).map((n) => `LOAD ${n}`)
