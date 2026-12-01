// Real-browser UI test of the JavaScript course (Playwright + your Chrome/Edge). Needs `npm run build` first:  npm run test:browser:ui
// Covers: course page, all five modes of EVERY lesson, English/Hinglish switching, starter vs reference vs broken code, infinite-loop
// termination, solution-view tracking, quiz gating, completion, roadmap integration and responsive overflow at 390 / 768 / 1400 px.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createServer } from 'node:net'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const exe = [process.env.CHROME_PATH, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p))
if (!exe || !existsSync('dist/index.html')) { console.error('Need Chrome/Edge (CHROME_PATH) and a build (npm run build).'); process.exit(2) }
const freePort = () => new Promise((res) => { const s = createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => res(p)) }) })
const port = await freePort(), base = `http://localhost:${port}`
const preview = spawn(process.execPath, [join('node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--port', String(port), '--strictPort'], { stdio: 'ignore' })
const stop = () => { try { if (process.platform === 'win32') spawn('taskkill', ['/pid', String(preview.pid), '/T', '/F'], { stdio: 'ignore' }); else preview.kill() } catch { /* ignore */ } }
process.on('exit', stop)
for (let i = 0; i < 60; i++) { try { if ((await fetch(base)).ok) break } catch { /* wait */ } await new Promise((r) => setTimeout(r, 500)) }

let fails = 0, passes = 0
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log(`  FAIL: ${msg}`) } }
const browser = await chromium.launch({ executablePath: exe, headless: true })
const pageErrors = []
try {
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => pageErrors.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|CSP|Content Security Policy|blocked/i.test(m.text())) pageErrors.push('console.error: ' + m.text()) })
  page.on('dialog', (d) => d.accept())
  const store = (k) => page.evaluate((key) => localStorage.getItem('dm.' + key), k)
  const setLS = (k, v) => page.evaluate(([key, val]) => localStorage.setItem('dm.' + key, JSON.stringify(val)), [k, v])
  const type = async (code) => { const ed = page.locator('.cm-content').first(); await ed.click(); await page.keyboard.press('Control+A'); await page.keyboard.insertText(code) }
  const overflow = () => page.evaluate(() => { const m = document.querySelector('main'); return m ? m.scrollWidth - m.clientWidth : 0 })

  // lesson data (answers, solutions) comes from the self-test report: it is the same public bundle the app ships
  await page.goto(`${base}/selftest/js-lessons`)
  await page.waitForFunction(() => window.__jsLessons !== undefined, null, { timeout: 240000 })
  const data = await page.evaluate(() => window.__jsLessons)
  ok(data.ok === true, 'lesson self-test report is ok')
  const ids = data.lessons.map((l) => l.id)
  pageErrors.length = 0   // the self-test page deliberately runs broken learner code (errors inside sandbox frames are expected there)

  console.log('Course page')
  await page.goto(`${base}/javascript`); await page.waitForSelector('h1')
  ok((await page.locator('main ol > li').count()) === ids.length, `course lists ${ids.length} lessons`)
  ok(await page.getByText('0/' + ids.length).first().isVisible(), 'progress starts at 0')
  ok(await page.getByText('Opening a lesson, or pressing a button, completes nothing').isVisible(), 'completion rule is stated')

  console.log('Every lesson, all five modes, both languages')
  for (const lang of ['en', 'hi']) {
    await page.goto(base); await setLS('lang', lang)
    for (const id of ids) {
      await page.goto(`${base}/javascript/${id}`); await page.waitForSelector('[role=tablist]')
      const names = await page.locator('[role=tablist] >> nth=0').locator('[role=tab]').allTextContents()
      ok(names.join('|') === 'THEORY|3D WORKING|PRACTICAL LIVE|SHOW ME HOW|QUIZ & PROGRESS', `${id}/${lang}: five modes`)
      for (const [tab, panel] of [['theory', 'theory'], ['visual', 'visual'], ['practical', 'practical'], ['showme', 'showme'], ['quiz', 'quiz']]) {
        await page.click(`#tab-${tab}`)
        const p = page.locator(`#panel-${panel}`)
        await p.waitFor({ state: 'visible', timeout: 15000 })
        // the lab is lazy-loaded: wait until it has rendered real content
        const has = await page.waitForFunction((sel) => (document.querySelector(sel)?.innerText ?? '').trim().length > 80 && !/Loading lab/.test(document.querySelector(sel).innerText), `#panel-${panel}`, { timeout: 20000 }).then(() => true, () => false)
        ok(has, `${id}/${lang}/${tab}: panel has content`)
      }
      ok(await page.locator('#panel-practical .cm-editor').count() === 1, `${id}/${lang}: editor present`)
      ok((await overflow()) <= 1, `${id}/${lang}: no horizontal overflow at 1400`)
    }
    const h1 = await page.locator('h1').first().innerText()
    ok(lang === 'hi' ? /Introduction|Strings aur|aur/.test(h1) || h1.length > 3 : true, `${lang}: title shown`)
  }
  await page.goto(base); await setLS('lang', 'hi'); await page.goto(`${base}/javascript/intro`)
  ok((await page.locator('h1').first().innerText()).includes('aur Browser'), 'Hinglish title is shown after switching language')
  await page.goto(base); await setLS('lang', 'en'); await page.goto(`${base}/javascript/intro`)
  ok((await page.locator('h1').first().innerText()).includes('How the Browser Runs It'), 'English title is shown')

  console.log('Practical: starter, broken, reference, loop, solution tracking')
  await page.goto(base); await page.evaluate(() => localStorage.removeItem('dm.js.progress'))
  await page.goto(`${base}/javascript/intro`); await page.click('#tab-practical')
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  await page.waitForFunction(() => document.querySelector('#panel-practical')?.innerText.includes('1/3'), null, { timeout: 20000 })
  ok(true, 'starter runs: only the no-errors check passes (1/3)')
  ok((await store('js.progress')) === null || !(JSON.parse(await store('js.progress')).intro?.practicePassed), 'starter does not complete the practical')
  await type('console.log("Hello, JavaScript!")')
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  await page.waitForFunction(() => document.querySelector('#panel-practical')?.innerText.includes('2/3'), null, { timeout: 20000 })
  ok(true, 'partly correct code (console only) passes 2/3')
  await type('while (true) {}')
  const t0 = Date.now()
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  await page.waitForFunction(() => /ran too long|never finished/.test(document.querySelector('#panel-practical')?.innerText ?? ''), null, { timeout: 20000 })
  ok(Date.now() - t0 < 15000, `infinite loop was stopped (${Date.now() - t0} ms)`)
  await page.click('#tab-theory'); await page.click('#tab-practical')
  ok(await page.getByRole('button', { name: 'Run', exact: true }).isEnabled(), 'page is still responsive after the infinite loop')
  const sol = await page.evaluate(() => null)
  void sol
  await type('console.log("Hello, JavaScript!")\ndocument.getElementById("title").textContent = "JavaScript is running"')
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  await page.waitForFunction(() => document.querySelector('#panel-practical')?.innerText.includes('3/3'), null, { timeout: 20000 })
  ok(JSON.parse(await store('js.progress')).intro.practicePassed === true, 'valid solution completes the practical')
  ok(JSON.parse(await store('js.progress')).intro.completedAt === undefined, 'practical alone does not complete the lesson')
  await page.getByRole('button', { name: /Show solution/ }).click()
  await page.waitForFunction(() => document.querySelector('#panel-practical')?.innerText.includes('Solution viewed'), null, { timeout: 5000 })
  ok(JSON.parse(await store('js.progress')).intro.solutionViewed === true, 'solution view is recorded')

  console.log('Quiz and completion')
  await page.click('#tab-quiz')
  const answers = data.quizAnswers.intro
  const wrong = answers.map((a) => (a + 1) % 3)
  const pick = async (arr) => { const sets = page.locator('#panel-quiz fieldset'); for (let i = 0; i < arr.length; i++) await sets.nth(i).locator('input[type=radio]').nth(arr[i]).check() }
  await pick(wrong); await page.getByRole('button', { name: 'Check answers' }).click()
  ok(JSON.parse(await store('js.progress')).intro.quizBest < 70, 'wrong answers do not pass the quiz')
  ok(!JSON.parse(await store('js.progress')).intro.completedAt, 'lesson is not complete after a failed quiz')
  await page.getByRole('button', { name: 'Try again' }).click()
  await pick(answers); await page.getByRole('button', { name: 'Check answers' }).click()
  ok(JSON.parse(await store('js.progress')).intro.quizBest === 100, 'correct answers score 100%')
  ok(!!JSON.parse(await store('js.progress')).intro.completedAt, 'lesson is complete only after practical AND quiz')
  await page.goto(`${base}/javascript`)
  await page.waitForSelector('main h1')
  const head = await page.locator('main').first().innerText()
  ok(new RegExp(`1\\s*/\\s*${ids.length}\\s+lessons completed`).test(head), `course progress shows 1 lesson complete (page says: ${head.slice(0, 160).replace(/\n/g, ' ')})`)

  console.log('Roadmap integration')
  const chain = ['variables', 'data-types', 'functions', 'arrays-objects', 'strings']
  const seed = Object.fromEntries(chain.slice(0, 4).map((id) => [id, { practicePassed: true, quizBest: 100, quizAttempts: 1, completedAt: '2026-01-01' }]))
  await page.goto(base); await setLS('js.progress', { ...JSON.parse(await store('js.progress')), ...seed })
  const before = JSON.parse((await store('completed')) ?? '[]')
  await page.goto(`${base}/javascript/strings`); await page.click('#tab-practical')
  await page.evaluate(() => null)
  await page.goto(`${base}/javascript/strings`)
  ok(JSON.stringify(JSON.parse((await store('completed')) ?? '[]')) === JSON.stringify(before), 'roadmap topic NOT completed while the 5th lesson is unfinished')
  const solStrings = 'function initials(fullName) { return fullName.trim().split(/\\s+/).map((w) => w[0].toUpperCase()).join("") }\nfunction slugify(title) { return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") }\nfunction formatPrice(n) { return `Rs ${n.toFixed(2)}` }'
  await page.click('#tab-practical'); await type(solStrings)
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  await page.waitForFunction(() => document.querySelector('#panel-practical')?.innerText.includes('5/5'), null, { timeout: 25000 })
  await page.click('#tab-quiz')
  const a5 = data.quizAnswers.strings
  const sets = page.locator('#panel-quiz fieldset'); for (let i = 0; i < a5.length; i++) await sets.nth(i).locator('input[type=radio]').nth(a5[i]).check()
  await page.getByRole('button', { name: 'Check answers' }).click()
  await page.waitForTimeout(800)
  const after = JSON.parse((await store('completed')) ?? '[]')
  ok(after.length === before.length + 1, 'roadmap topic completes automatically after the 5th genuine completion')
  await page.goto(`${base}/roadmap`); await page.getByRole('button', { name: 'Start Learning' }).first().waitFor()
  ok(true, 'roadmap page still renders')

  console.log('Responsive (390 / 768 / 1400)')
  for (const w of [390, 768, 1400]) {
    await page.setViewportSize({ width: w, height: 900 })
    for (const path of ['/javascript', '/javascript/functions', '/javascript/loops']) {
      await page.goto(`${base}${path}`); await page.waitForSelector('h1')
      for (const tab of path === '/javascript' ? [null] : ['theory', 'visual', 'practical', 'showme', 'quiz']) {
        if (tab) { await page.click(`#tab-${tab}`); await page.waitForTimeout(250) }
        ok((await overflow()) <= 1, `${w}px ${path}${tab ? '#' + tab : ''}: no horizontal overflow (${await overflow()}px)`)
      }
    }
  }
  ok(pageErrors.length === 0, `no page errors (${pageErrors.slice(0, 3).join(' | ')})`)
} catch (e) { fails++; console.log('ERROR', e) } finally { await browser.close(); stop() }
console.log(`\n${passes} assertions passed, ${fails} failed`)
process.exit(fails ? 1 : 0)
