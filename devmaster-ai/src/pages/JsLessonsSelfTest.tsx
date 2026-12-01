import { useEffect, useState } from 'react'
import { runLessonsSelfTest, type LessonsReport } from '../features/js/lessonsSelfTest'

declare global { interface Window { __jsLessons?: LessonsReport | { error: string } } }

// Internal page (not in the navigation). Proves every JavaScript lesson check and visual in the real browser.
export default function JsLessonsSelfTest() {
  const [report, setReport] = useState<LessonsReport | { error: string } | null>(null)
  useEffect(() => {
    runLessonsSelfTest().then((r) => { window.__jsLessons = r; setReport(r) }).catch((e: Error) => { const r = { error: String(e?.stack ?? e) }; window.__jsLessons = r; setReport(r) })
  }, [])
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">JavaScript lessons self-test (real browser)</h1>
      {!report ? <p>Running…</p> : <pre id="selftest-result" className="overflow-auto rounded-xl bg-panel2 p-3 text-xs">{JSON.stringify(report, null, 2)}</pre>}
    </div>
  )
}
