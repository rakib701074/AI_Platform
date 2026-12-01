// Runs the CSS course self-test in a REAL browser: starts `vite preview`, opens /selftest/css in headless Chrome/Edge via the
// DevTools protocol and prints the report. Needs: a production build (`npm run build`) and a local Chrome or Edge.
//   npm run test:browser                (CHROME_PATH=... to choose a browser)
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const candidates = [process.env.CHROME_PATH, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean)
const chrome = candidates.find((p) => existsSync(p))
if (!chrome) { console.error('No Chrome/Edge found. Set CHROME_PATH.'); process.exit(2) }
if (!existsSync('dist/index.html')) { console.error('dist/ missing. Run `npm run build` first.'); process.exit(2) }

const freePort = () => new Promise((res) => { const s = createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => res(p)) }) })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const web = await freePort(), dbg = await freePort()
const isWin = process.platform === 'win32'
const preview = spawn(process.execPath, [join('node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--port', String(web), '--strictPort'], { stdio: 'ignore' })
const browser = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', `--remote-debugging-port=${dbg}`, `--user-data-dir=${join(tmpdir(), 'dm-selftest-' + dbg)}`, 'about:blank'], { stdio: 'ignore' })
const cleanup = () => { try { browser.kill() } catch { /* ignore */ } try { if (isWin) spawn('taskkill', ['/pid', String(preview.pid), '/T', '/F'], { stdio: 'ignore' }); else preview.kill() } catch { /* ignore */ } }
process.on('exit', cleanup)

try {
  for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://localhost:${web}/`)).ok) break } catch { /* wait */ } await sleep(500) }
  let targets
  for (let i = 0; i < 60; i++) { try { targets = await (await fetch(`http://localhost:${dbg}/json`)).json(); if (targets.length) break } catch { /* wait */ } await sleep(250) }
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl)
  await new Promise((r) => (ws.onopen = r))
  let id = 0; const waiting = new Map()
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id) } }
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; waiting.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: `http://localhost:${web}/selftest/css` })
  let report
  for (let i = 0; i < 240; i++) {
    const r = await send('Runtime.evaluate', { expression: 'JSON.stringify(window.__cssSelfTest ?? null)', returnByValue: true })
    if (r.result?.result?.value && r.result.result.value !== 'null') { report = JSON.parse(r.result.result.value); break }
    await sleep(500)
  }
  if (!report) throw new Error('Timed out waiting for the self-test report')
  if (report.error) throw new Error(report.error)
  console.log(`Browser: ${report.userAgent}`)
  console.log(`Lessons: ${report.counts.lessons}  checks: ${report.counts.checks}  alternative solutions: ${report.counts.alternatives}  deliberate failures: ${report.counts.mutations}  engine-agreement cases: ${report.counts.agreementCases}`)
  let bad = 0
  for (const l of report.lessons) {
    const issues = [...l.solution.map((x) => `reference solution failed check "${x}"`), ...(l.starterAllPass ? ['starter code passes every check'] : []), ...l.alternatives, ...l.mutations, ...l.uncoveredChecks.map((c) => `no deliberate failure covers check "${c}"`)]
    console.log(`${issues.length ? 'FAIL' : 'ok  '} ${l.id}${issues.length ? '\n   - ' + issues.join('\n   - ') : ''}`)
    bad += issues.length
  }
  for (const a of report.agreement) { console.log(`FAIL agreement: ${a}`); bad++ }
  console.log(bad ? `\n${bad} problem(s)` : '\nAll browser checks passed.')
  process.exitCode = bad ? 1 : 0
} catch (e) {
  console.error(e.message ?? e); process.exitCode = 1
} finally { cleanup() }
