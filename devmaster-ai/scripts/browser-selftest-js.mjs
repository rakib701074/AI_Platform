// Real-browser verification of the JavaScript course, using Playwright (playwright-core) with your installed Chrome or Edge.
// Needs a production build first:  npm run build   then:  npm run test:browser:js
//  1. /selftest/js     : deliberate ATTACKS against the sandbox (loops, parent access, storage, network, eval, navigation, forgery...)
//  2. network proof    : records every network request the browser makes and fails if any external host is contacted
//  3. /selftest/js-lessons : every lesson's reference solution, starter, valid alternatives and deliberately broken solutions
// Set CHROME_PATH to choose the browser. No browser is downloaded.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createServer } from 'node:net'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const candidates = [process.env.CHROME_PATH, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean)
const exe = candidates.find((p) => existsSync(p))
if (!exe) { console.error('No Chrome/Edge found. Set CHROME_PATH.'); process.exit(2) }
if (!existsSync('dist/index.html')) { console.error('dist/ missing. Run `npm run build` first.'); process.exit(2) }

const freePort = () => new Promise((res) => { const s = createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => res(p)) }) })
const port = await freePort()
const isWin = process.platform === 'win32'
const preview = spawn(process.execPath, [join('node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--port', String(port), '--strictPort'], { stdio: 'ignore' })
const stopPreview = () => { try { if (isWin) spawn('taskkill', ['/pid', String(preview.pid), '/T', '/F'], { stdio: 'ignore' }); else preview.kill() } catch { /* ignore */ } }
process.on('exit', stopPreview)
const base = `http://localhost:${port}`
for (let i = 0; i < 60; i++) { try { if ((await fetch(base)).ok) break } catch { /* wait */ } await new Promise((r) => setTimeout(r, 500)) }

let failures = 0
const browser = await chromium.launch({ executablePath: exe, headless: true })
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await ctx.newPage()
  // A request is only a problem if the browser actually got an answer from an external host. Requests blocked by the CSP are the expected outcome.
  const external = [], blocked = []
  const isExternal = (u) => !['localhost', '127.0.0.1'].includes(u.hostname) && !['data:', 'blob:', 'about:'].includes(u.protocol)
  page.on('response', (r) => { const u = new URL(r.url()); if (isExternal(u)) external.push(`${r.status()} ${r.url()}`) })
  page.on('requestfailed', (r) => { const u = new URL(r.url()); if (isExternal(u)) blocked.push(`${r.failure()?.errorText ?? 'failed'} ${r.url()}`) })
  const downloads = []
  page.on('download', (d) => downloads.push(d.suggestedFilename()))
  const popups = []
  ctx.on('page', (p) => { if (p !== page) popups.push(p.url()) })

  const wait = async (key) => {
    await page.waitForFunction((k) => window[k] !== undefined, key, { timeout: 180000 })
    return page.evaluate((k) => window[k], key)
  }

  // 1. attacks ---------------------------------------------------------------------------------------------------------
  await page.goto(`${base}/selftest/js`)
  const sec = await wait('__jsSecurity')
  if (sec.error) throw new Error(sec.error)
  console.log(`Browser: ${sec.userAgent}`)
  console.log(`Sandbox attack tests: ${sec.cases.length} (navigation lockdown active: ${sec.lockdown})`)
  for (const c of sec.cases) {
    console.log(`  ${c.passed ? 'PASS' : 'FAIL'}  ${c.id} [${c.status}, ${c.ms}ms]: ${c.attack}`)
    if (!c.passed) { failures++; c.problems.forEach((p) => console.log(`        - ${p}`)) }
  }
  // 2. network proof ---------------------------------------------------------------------------------------------------
  console.log(`External requests ANSWERED by a remote host during the attacks: ${external.length}${external.length ? ' -> ' + JSON.stringify(external.slice(0, 5)) : ''}`)
  console.log(`External requests attempted but blocked in the browser: ${blocked.length}${blocked.length ? ' (e.g. ' + blocked.slice(0, 3).join('; ') + ')' : ''}`)
  if (external.length) failures++
  console.log(`Downloads triggered: ${downloads.length}; popups opened: ${popups.length}`)
  if (downloads.length || popups.length) failures++

  if (process.env.ONLY_SECURITY) { console.log('(lessons skipped: ONLY_SECURITY=1)'); throw Object.assign(new Error('skip'), { skip: true }) }
  // 3. lessons ---------------------------------------------------------------------------------------------------------
  await page.goto(`${base}/selftest/js-lessons`)
  const les = await wait('__jsLessons')
  if (les.error) throw new Error(les.error)
  console.log(`Lessons: ${les.counts.lessons}  checks: ${les.counts.checks}  alternative solutions: ${les.counts.alternatives}  deliberate failures: ${les.counts.mutations}  visual-vs-runtime comparisons: ${les.counts.comparisons}`)
  for (const l of les.lessons) {
    const issues = [...l.solution.map((x) => `reference solution failed check "${x}"`), ...(l.starterAllPass ? ['starter code passes every check'] : []), ...l.alternatives, ...l.mutations, ...l.uncoveredChecks.map((c) => `no deliberate failure covers check "${c}"`), ...l.visual]
    console.log(`  ${issues.length ? 'FAIL' : 'PASS'}  ${l.id} (${l.checks} checks, ${l.alternativeCount} alternatives, ${l.mutationCount} deliberate failures)`)
    if (issues.length) { failures++; issues.forEach((p) => console.log(`        - ${p}`)) }
  }
  if (les.comparisons.length) { failures++; les.comparisons.forEach((p) => console.log(`  VISUAL MISMATCH: ${p}`)) }
  console.log(`External requests after lesson tests: ${external.length}`)
  if (external.length) failures++
} catch (e) {
  if (!e.skip) { console.error(e); failures++ }
} finally {
  await browser.close()
  stopPreview()
}
console.log(failures ? `\nFAILED: ${failures} problem group(s)` : '\nAll browser checks passed.')
process.exit(failures ? 1 : 0)
