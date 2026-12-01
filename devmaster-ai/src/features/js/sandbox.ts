// Browser side of the sandbox: creates the frame, validates messages, enforces limits and terminates the frame.
import { buildSandboxDoc, LIMITS, SANDBOX_ATTR } from './sandboxDoc'
import type { JsCheck, JsMocks, JsSource } from './types'

export interface LogLine { l: string; t: string }
export type RunStatus = 'ok' | 'timeout' | 'navigation' | 'flood' | 'no-result'
export interface RunResult {
  status: RunStatus
  logs: LogLine[]
  errors: string[]
  violations: string[]                       // what the Content-Security-Policy blocked (network, external files...)
  truncated: boolean
  checks: { id: string; passed: boolean; msg: string }[]
  ms: number
}
export interface RunOpts {
  checks?: JsCheck[]; settleMs?: number; mocks?: JsMocks; modules?: boolean
  timeoutMs?: number
  mount?: HTMLElement | null                 // visible preview: the frame is kept inside this element after the run
  width?: number; height?: number
  onLog?: (l: LogLine) => void               // output produced AFTER the run finished (clicks, timers in the preview)
  onFrame?: (f: HTMLIFrameElement) => void
  onDispose?: (dispose: () => void) => void   // call it before the next run / on unmount to stop the kept preview frame and its listener
}

const EMPTY = (status: RunStatus, ms: number, extra: Partial<RunResult> = {}): RunResult => ({ status, logs: [], errors: [], violations: [], truncated: false, checks: [], ms, ...extra })

/**
 * Runs the learner's code in a fresh sandboxed frame. The frame is `sandbox="allow-scripts"` only (opaque origin, see sandboxDoc.ts).
 * The parent never evaluates learner code. When the wall-clock limit is hit (for example an infinite loop) the frame is REMOVED,
 * which terminates its scripts. Verified in a real Chrome by the attack tests (see docs/SANDBOX_SECURITY.md for the limits of that claim).
 */
export function runSandbox(src: JsSource, o: RunOpts = {}): Promise<RunResult> {
  const token = crypto.randomUUID()
  const started = performance.now()
  const timeoutMs = o.timeoutMs ?? LIMITS.defaultTimeoutMs + (o.settleMs ?? 0) + (o.checks?.length ?? 0) * 50
  const frame = document.createElement('iframe')
  frame.setAttribute('sandbox', SANDBOX_ATTR)
  frame.setAttribute('referrerpolicy', 'no-referrer')
  frame.setAttribute('title', o.mount ? 'Live preview of your code' : 'Hidden check frame')
  if (o.mount) { frame.style.cssText = `width:${o.width ?? 0 ? o.width + 'px' : '100%'};height:${o.height ?? 300}px;border:0;background:#fff;max-width:100%;` }
  else { frame.setAttribute('aria-hidden', 'true'); frame.tabIndex = -1; frame.style.cssText = 'position:fixed;left:-20000px;top:0;width:800px;height:600px;border:0;pointer-events:none;' }

  return new Promise<RunResult>((resolve) => {
    let loads = 0, foreign = 0, settled = false
    const cleanup = () => { window.removeEventListener('message', onMsg); clearTimeout(timer) }
    const kill = () => { frame.remove() }
    o.onDispose?.(() => { settled = true; cleanup(); kill() })
    const finish = (r: RunResult, keep: boolean) => { if (settled) return; settled = true; if (!keep) { cleanup(); kill() } else { clearTimeout(timer) } resolve(r) }

    const onMsg = (e: MessageEvent) => {
      if (e.source !== frame.contentWindow) return
      const d = e.data as { token?: string; type?: string; entry?: LogLine } & Partial<RunResult> | null
      if (!d || d.token !== token) {
        // Anything else from the frame is untrusted. Too many of them means a flood: terminate.
        if (++foreign > LIMITS.maxForeignMessages) { finish(EMPTY('flood', performance.now() - started), false) }
        return
      }
      if (d.type === 'log' && d.entry && settled && o.onLog) { o.onLog({ l: String(d.entry.l), t: String(d.entry.t).slice(0, LIMITS.maxLineChars) }); return }
      if (d.type === 'done') {
        const ok = loads <= 1
        finish({
          status: ok ? 'ok' : 'navigation',
          logs: (d.logs ?? []).slice(0, LIMITS.maxLogLines).map((x) => ({ l: String(x.l), t: String(x.t) })),
          errors: (d.errors ?? []).slice(0, 20).map(String),
          violations: [...new Set((d.violations ?? []).map(String))].slice(0, 20),
          truncated: !!(d as { trunc?: boolean }).trunc,
          checks: (d.checks ?? []).map((c) => ({ id: String(c.id), passed: c.passed === true, msg: String(c.msg ?? '') })),
          ms: performance.now() - started,
        }, !!o.mount && ok)
        if (!ok) { cleanup(); kill() }
      }
    }
    // A second load means the frame navigated itself (location change, meta refresh, form): not allowed.
    frame.addEventListener('load', () => { loads++; if (loads > 1 && !settled) finish(EMPTY('navigation', performance.now() - started), false) })
    const timer = setTimeout(() => finish(EMPTY(loads ? 'timeout' : 'no-result', performance.now() - started), false), timeoutMs)
    window.addEventListener('message', onMsg)
    frame.srcdoc = buildSandboxDoc(src, { token, settleMs: o.settleMs, mocks: o.mocks, modules: o.modules, checks: o.checks, source: src.js })
    ;(o.mount ?? document.body).appendChild(frame)
    o.onFrame?.(frame)
  })
}

export const failedIds = (r: RunResult) => r.checks.filter((c) => !c.passed).map((c) => c.id)
export const statusMessage = (s: RunStatus): string | null =>
  s === 'timeout' ? 'Your code ran too long and was stopped (possible infinite loop or heavy work). The sandbox was terminated.' :
  s === 'navigation' ? 'Your code tried to navigate or reload the frame. That is blocked in the sandbox.' :
  s === 'flood' ? 'Your code sent too many messages to the page. It was stopped.' :
  s === 'no-result' ? 'The code never finished loading (it may block forever at the top level). The sandbox was terminated.' : null

// Navigation lockdown: the app page must carry a CSP whose frame-src does not allow external sites. Without it a sandboxed frame
// could navigate itself to any URL and that request would reach the host. If it is missing, running learner code is DISABLED.
export function navigationLockdownActive(doc: Document = document): boolean {
  const metas = [...doc.querySelectorAll('meta[http-equiv="Content-Security-Policy" i]')]
  return metas.some((m) => {
    const fs = /(?:^|;)\s*frame-src\s+([^;]*)/i.exec(m.getAttribute('content') ?? '')
    return !!fs && !/(\*|https?:)/i.test(fs[1])
  })
}
