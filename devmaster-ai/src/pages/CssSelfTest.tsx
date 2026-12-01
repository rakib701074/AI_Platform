import { useEffect, useState } from 'react'
import { runCssSelfTest, type SelfTestReport } from '../features/css/selfTest'

declare global { interface Window { __cssSelfTest?: SelfTestReport | { error: string } } }

// Internal page (not in the navigation). Runs the CSS course's task checks against the real browser engine.
// Driven by scripts/browser-selftest.mjs; also fine to open by hand at /selftest/css.
export default function CssSelfTest() {
  const [report, setReport] = useState<SelfTestReport | { error: string } | null>(null)
  useEffect(() => {
    runCssSelfTest().then((r) => { window.__cssSelfTest = r; setReport(r) }).catch((e: Error) => { const r = { error: String(e?.stack ?? e) }; window.__cssSelfTest = r; setReport(r) })
  }, [])
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">CSS course self-test (real browser)</h1>
      {!report ? <p>Running…</p> : <pre id="selftest-result" className="overflow-auto rounded-xl bg-panel2 p-3 text-xs">{JSON.stringify(report, null, 2)}</pre>}
    </div>
  )
}
