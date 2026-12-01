import { useEffect, useState } from 'react'
import { runSecurityTests, type SecurityReport } from '../features/js/securityTests'

declare global { interface Window { __jsSecurity?: SecurityReport | { error: string } } }

// Internal page (not in the navigation). Runs the sandbox attack tests in the real browser. Driven by scripts/browser-selftest-js.mjs.
export default function JsSelfTest() {
  const [report, setReport] = useState<SecurityReport | { error: string } | null>(null)
  useEffect(() => {
    runSecurityTests().then((r) => { window.__jsSecurity = r; setReport(r) }).catch((e: Error) => { const r = { error: String(e?.stack ?? e) }; window.__jsSecurity = r; setReport(r) })
  }, [])
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">JavaScript sandbox self-test (real browser)</h1>
      {!report ? <p>Running…</p> : <pre id="selftest-result" className="overflow-auto rounded-xl bg-panel2 p-3 text-xs">{JSON.stringify(report, null, 2)}</pre>}
    </div>
  )
}
