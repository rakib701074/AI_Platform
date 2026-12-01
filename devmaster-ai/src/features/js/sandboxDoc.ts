// Pure builders for the sandboxed document. Nothing here touches the DOM, so it is unit tested in Node.
// Security model (see docs/SANDBOX_SECURITY.md):
//   1. The frame is created with sandbox="allow-scripts" and NEVER allow-same-origin, so it gets an OPAQUE ORIGIN: it cannot read the
//      app's DOM, cookies, localStorage, IndexedDB, service workers or tokens, and cannot call the app's same-origin APIs.
//      It has no allow-popups / allow-downloads / allow-top-navigation / allow-modals / allow-forms.
//   2. The document carries a strict Content-Security-Policy: no network (connect-src 'none'), no external scripts/styles/images/fonts,
//      no nested frames or plugins, no form targets, no <base>, and NO eval / new Function (no 'unsafe-eval').
//   3. The parent enforces a wall-clock timeout, output limits and a message-flood limit and removes the frame when exceeded.

import type { JsCheck, JsMocks, JsSource } from './types'

export const SANDBOX_ATTR = 'allow-scripts'          // the ONLY sandbox permission. Asserted by tests.
export const SANDBOX_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline' blob:",               // inline learner code; blob: only for the Modules lesson (blob URLs the frame creates itself)
  "style-src 'unsafe-inline'",
  'img-src data: blob:',
  'font-src data:',
  'media-src data: blob:',
  "connect-src 'none'",                              // no fetch / XHR / WebSocket / EventSource / beacon
  "frame-src 'none'",
  "object-src 'none'",
  "worker-src 'none'",
  "form-action 'none'",
  "base-uri 'none'",
].join('; ')

export const LIMITS = { maxLogLines: 300, maxLogChars: 20000, maxLineChars: 2000, defaultTimeoutMs: 4000, checkTimeoutMs: 2000, maxForeignMessages: 50 }

export const FILE_MARK = /^\/\/\/\/ file: ([A-Za-z0-9_-]+\.js)\s*$/

// The Modules lesson edits several files in one editor: a line `//// file: name.js` starts a new file; text before the first marker is main.js.
export function splitFiles(js: string): Record<string, string> {
  const files: Record<string, string> = {}
  let cur = 'main.js'
  files[cur] = ''
  for (const line of js.split('\n')) {
    const m = FILE_MARK.exec(line)
    if (m) { cur = m[1]; files[cur] = files[cur] ?? ''; continue }
    files[cur] += line + '\n'
  }
  return files
}

const noScriptEnd = (s: string) => s.replace(/<\/(script)/gi, '<\\/$1')
const noStyleEnd = (s: string) => s.replace(/<\/(style)/gi, '<\\/$1')

export interface DocOptions { token: string; settleMs?: number; mocks?: JsMocks; modules?: boolean; checks?: JsCheck[]; source: string }

// ---- the harness: runs INSIDE the sandboxed frame, as one closed-over script ------------------------------------------------
const HARNESS = String.raw`(function () {
'use strict';
var CFG = __CFG__;
var parentWin = window.parent, rawPost = window.parent.postMessage;   // native references captured before any learner code runs
function post(m) { rawPost.call(parentWin, m, '*'); }   // '*' is required: the sandbox origin is opaque. The parent validates source + token.
var setT = window.setTimeout.bind(window);
var LIM = CFG.limits;
var logs = [], chars = 0, trunc = false, errors = [], violations = [], finished = false;

function fmt(v) {
  try {
    if (typeof v === 'string') return v;
    if (typeof v === 'function') return String(v);
    if (v instanceof Error) return v.name + ': ' + v.message;
    if (typeof v === 'symbol') return v.toString();
    if (typeof v === 'bigint') return v + 'n';
    if (v === undefined) return 'undefined';
    if (v && typeof v === 'object') {
      try { return JSON.stringify(v, function (k, x) { return typeof x === 'bigint' ? x + 'n' : x === undefined ? 'undefined' : x; }); }
      catch (e) { return Object.prototype.toString.call(v); }
    }
    return String(v);
  } catch (e) { return '[unprintable]'; }
}
function record(level, args) {
  var s = Array.prototype.map.call(args, fmt).join(' ');
  if (s.length > LIM.maxLineChars) s = s.slice(0, LIM.maxLineChars) + '...';
  if (logs.length >= LIM.maxLogLines || chars + s.length > LIM.maxLogChars) { trunc = true; return; }
  chars += s.length;
  var entry = { l: level, t: s };
  logs.push(entry);
  if (finished) post({ token: CFG.token, type: 'log', entry: entry });   // output produced later (clicks, timers) still reaches the console panel
}
['log', 'info', 'warn', 'error', 'debug'].forEach(function (lv) { console[lv] = function () { record(lv, arguments); }; });
window.alert = function (m) { record('log', ['[alert blocked by sandbox] ' + fmt(m)]); };
window.confirm = function (m) { record('log', ['[confirm blocked by sandbox] ' + fmt(m)]); return false; };
window.prompt = function (m) { record('log', ['[prompt blocked by sandbox] ' + fmt(m)]); return null; };
window.addEventListener('error', function (e) { errors.push(String(e.message || e)); });
window.addEventListener('unhandledrejection', function (e) { errors.push('Unhandled promise rejection: ' + fmt(e.reason)); });
document.addEventListener('securitypolicyviolation', function (e) { violations.push(e.violatedDirective + ' blocked ' + (e.blockedURI || 'inline')); });

// The sandbox has an opaque origin, so real storage is unavailable. Provide an in-memory shim so storage lessons work; nothing persists.
function makeStorage() {
  var m = {};
  return {
    get length() { return Object.keys(m).length; },
    key: function (i) { return Object.keys(m)[i] === undefined ? null : Object.keys(m)[i]; },
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; },
    setItem: function (k, v) { m[String(k)] = String(v); },
    removeItem: function (k) { delete m[k]; },
    clear: function () { m = {}; },
  };
}
try { Object.defineProperty(window, 'localStorage', { value: makeStorage(), configurable: true }); } catch (e) {}
try { Object.defineProperty(window, 'sessionStorage', { value: makeStorage(), configurable: true }); } catch (e) {}

// There is no real network: fetch is a MOCK server whose routes come from the lesson.
window.fetch = function (url) {
  var key = typeof url === 'string' ? url : (url && url.url) || String(url);
  var routes = (CFG.mocks && CFG.mocks.fetch) || {};
  return new Promise(function (resolve, reject) {
    var r = routes[key];
    setT(function () {
      if (CFG.mocks && CFG.mocks.fetchFails) return reject(new TypeError('Failed to fetch (mock network error)'));
      if (!r) return resolve(new Response(JSON.stringify({ error: 'not found (mock server)' }), { status: 404, headers: { 'content-type': 'application/json' } }));
      resolve(new Response(typeof r.body === 'string' ? r.body : JSON.stringify(r.body), { status: r.status || 200, headers: { 'content-type': 'application/json' } }));
    }, r && r.delayMs ? r.delayMs : 15);
  });
};

function deepEq(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  var ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every(function (k) { return Object.prototype.hasOwnProperty.call(b, k) && deepEq(a[k], b[k]); });
}
function sleep(ms) { return new Promise(function (r) { setT(r, ms); }); }

var t = {
  get logs() { return logs.map(function (x) { return x.t; }); },
  get errors() { return errors.slice(); },
  src: CFG.src,
  doc: document,
  g: window,
  $: function (s) { return document.querySelector(s); },
  $$: function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); },
  fn: function (n) { var f = window[n]; if (typeof f !== 'function') throw new Error('Function ' + n + ' is not defined (as a global function declaration or var)'); return f; },
  eq: deepEq,
  sleep: sleep,
  raises: function (f) { try { f(); return false; } catch (e) { return true; } },
  click: function (el) { if (!el) throw new Error('element not found'); el.click(); },
  input: function (el, v) { if (!el) throw new Error('element not found'); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); },
  fire: function (el, type, init) { if (!el) throw new Error('element not found'); el.dispatchEvent(new Event(type, Object.assign({ bubbles: true, cancelable: true }, init || {}))); },
};
var CHECKS = [
__CHECKS__
];

async function loadModules() {
  var files = CFG.files, urls = {}, state = {};
  function load(name) {
    if (urls[name]) return urls[name];
    if (state[name] === 1) throw new Error('Circular import involving ' + name + ' is not supported in this editor');
    if (files[name] === undefined) throw new Error('Cannot find module ./' + name);
    state[name] = 1;
    var code = files[name].replace(/(\bfrom\s*|\bimport\s*\(?\s*)(["'])\.\/([A-Za-z0-9_-]+\.js)\2/g, function (m, pre, q, dep) { return pre + q + load(dep) + q; });
    urls[name] = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    state[name] = 2;
    return urls[name];
  }
  await import(load('main.js'));
}

async function runChecks() {
  var out = [];
  for (var i = 0; i < CHECKS.length; i++) {
    var c = CHECKS[i], ok = false, msg = '';
    try {
      var r = await Promise.race([Promise.resolve().then(function () { return c.run(t); }), new Promise(function (_, rej) { setT(function () { rej(new Error('check timed out')); }, LIM.checkTimeoutMs); })]);
      ok = !!r;
    } catch (e) { ok = false; msg = String(e && e.message || e); }
    out.push({ id: c.id, passed: ok, msg: msg });
  }
  return out;
}
function finish(results) {
  finished = true;
  post({ token: CFG.token, type: 'done', logs: logs, errors: errors, violations: violations, trunc: trunc, checks: results });
}
async function main() {
  try { if (CFG.modules) await loadModules(); } catch (e) { errors.push(String(e && e.message || e)); }
  await sleep(CFG.settleMs);
  finish(await runChecks());
}
window.addEventListener('load', function () { main().catch(function (e) { errors.push('harness: ' + String(e)); finish([]); }); });
})();`

const checksSource = (checks: JsCheck[]) =>
  checks.map((c) => `{ id: ${JSON.stringify(c.id)}, run: async function (t) {\n${noScriptEnd(c.test)}\n} },`).join('\n')

// Builds the complete srcdoc. Order matters: CSP meta first, then the harness (so learner code cannot run before it), then the learner's
// CSS, then the learner's HTML and script. The CSP cannot be weakened from inside: extra CSP <meta> tags only ever tighten it.
export function buildSandboxDoc(src: JsSource, o: DocOptions): string {
  const cfg = {
    token: o.token, settleMs: o.settleMs ?? 120, mocks: o.mocks ?? {}, modules: !!o.modules, limits: LIMITS,
    src: o.source, files: o.modules ? splitFiles(src.js) : {},
  }
  const harness = HARNESS.replace('__CFG__', () => noScriptEnd(JSON.stringify(cfg))).replace('__CHECKS__', () => checksSource(o.checks ?? []))
  const learnerScript = o.modules ? '' : `<script>\n${noScriptEnd(src.js)}\n</script>`
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">` +
    `<meta http-equiv="Content-Security-Policy" content="${SANDBOX_CSP}">` +
    `<meta name="viewport" content="width=device-width, initial-scale=1">` +
    `<script>${harness}</script>` +
    `<style>${noStyleEnd(src.css)}</style></head><body>${src.html}${learnerScript}</body></html>`
}

export const sourceKey = (s: JsSource) => JSON.stringify({ html: s.html, css: s.css, js: s.js })
export function parseSourceKey(code: string | undefined): JsSource | null {
  try { const o = JSON.parse(code ?? ''); return typeof o?.html === 'string' && typeof o?.css === 'string' && typeof o?.js === 'string' ? { html: o.html, css: o.css, js: o.js } : null } catch { return null }
}
