import { initialDB, runSQL } from '../features/database-lab/engine'

export interface RunOutput { ok: boolean; lines: string[] }

// Runs JavaScript in a hidden, sandboxed iframe (no same-origin access) and collects console output. Real execution.
export function runJs(code: string, timeoutMs = 3000): Promise<RunOutput> {
  return new Promise((resolve) => {
    const id = crypto.randomUUID()
    const lines: string[] = []
    let ok = true
    const iframe = document.createElement('iframe')
    iframe.sandbox.add('allow-scripts')
    iframe.style.display = 'none'
    let timer = 0
    const finish = () => {
      window.removeEventListener('message', onMsg)
      clearTimeout(timer)
      iframe.remove()
      resolve({ ok, lines })
    }
    const onMsg = (e: MessageEvent) => {
      if (e.source !== iframe.contentWindow || e.data?.id !== id) return
      if (e.data.type === 'done') return finish()
      if (e.data.type === 'error') ok = false
      lines.push(e.data.text)
    }
    timer = window.setTimeout(() => { ok = false; lines.push('Timed out after 3s'); finish() }, timeoutMs)
    window.addEventListener('message', onMsg)
    const safe = code.replace(/<\/script/gi, '<\\/script')
    iframe.srcdoc = `<!doctype html><script>
const id = ${JSON.stringify(id)}
const fmt = (a) => a.map(x => { try { return typeof x === 'string' ? x : JSON.stringify(x) } catch (e) { return String(x) } }).join(' ')
const send = (type, text) => parent.postMessage({ id, type, text }, '*')
console.log = (...a) => send('log', fmt(a)); console.error = (...a) => send('error', fmt(a))
;(async () => { try {
${safe}
} catch (e) { send('error', String(e)) } await new Promise((r) => setTimeout(r, 60)); send('done', '') })()
<\/script>`
    document.body.appendChild(iframe)
  })
}

// Runs SQL against a fresh copy of the fictional in-browser demo database. Never touches a real database.
export function runSqlDemo(sql: string): RunOutput {
  const r = runSQL(sql, initialDB())
  if (r.error) return { ok: false, lines: [`Error: ${r.error}`] }
  if (r.columns.length === 0) return { ok: true, lines: [r.message] }
  return { ok: true, lines: [r.columns.join(' | '), ...r.rows.map((row) => row.map((v) => String(v ?? 'NULL')).join(' | ')), `(${r.message})`] }
}

// Real HTTP HEAD request to this same site (same origin, so no CORS problems).
export async function runHttpHead(): Promise<RunOutput> {
  try {
    const res = await fetch(window.location.origin + '/', { method: 'HEAD', cache: 'no-store' })
    const hdrs = [...res.headers.entries()].slice(0, 8).map(([k, v]) => `${k}: ${v}`)
    return { ok: res.ok, lines: [`HTTP ${res.status} ${res.statusText}`.trim(), ...hdrs] }
  } catch (e) {
    return { ok: false, lines: [`Request failed: ${(e as Error).message}`] }
  }
}
