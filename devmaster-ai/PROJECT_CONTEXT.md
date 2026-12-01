# PROJECT_CONTEXT - DEVMASTER AI

Phase 1 of a larger All-Rounder Software Engineering Platform. Built as a frontend-only MVP.

## Decisions
- Stack: Vite, React 19, TypeScript, Tailwind v4 (CSS variables for theming, `dark` class on `<html>`), React Router 7, Framer Motion, R3F/Drei, Recharts, CodeMirror.
- State: `src/lib/AppState.tsx` (context) persisted via `useLocalStorage` (`dm.` prefix). `resetAll()` clears all `dm.*` keys.
- Content lives in `src/data/*` so it can later be replaced by API calls to the planned Laravel 12 + MySQL 8 + Redis backend.
- Lessons that can be completed (roadmap "available" topics + academy lessons) are aggregated in `src/data/lessons.ts` and drive progress, dashboard and certificates.
- Pages are lazy-loaded; the Three.js scene is a separate chunk (~960 kB).

## Integrity rules followed
- Nothing pretends to be real: AI features, OTP, scoring and code execution beyond HTML/CSS/JS are labelled DEMO.
- No real DB/SMS/email/WhatsApp/LLM connections; no secrets in the repo.
- Dashboard stat cards (40+ modules, 15+ projects, 22 agents, 1000+ exercises) are planned targets.

## Next phase suggestions
1. Laravel 12 API + auth (Sanctum), MySQL schema for users, lessons, progress.
2. LLM gateway (server-side key) for AI Teacher, Project Builder, Agents, Interview evaluation.
3. 3D versions of the remaining 8 visual demos; split bundle further.
4. Server-side sandbox for PHP/Python/SQL execution.
5. Automated tests (Vitest + Playwright).

## Learn & Visualize mode (Phase 1.1)
- Content model: `src/features/learning/courseTypes.ts`; lessons in `features/learning/lessons/*`; registry `courses.ts`.
- One shared step/selection state (LessonVisual) drives the generic 3D `FlowScene` and the 2D diagram; the 3D Lab reuses FlowScene via RequestScene.
- Commands: only real, safe runners (`src/lib/runners.ts`): sandboxed-iframe JS, in-browser demo SQL, same-origin HEAD request. Everything else is copy-only terminal instructions; destructive commands are flagged and never run.
- Progress reuses `dm.completed`; resume uses `dm.lastLesson`; `dm.cmdDone` / `dm.practiceDone` track steps.
- 3D labels are canvas-texture sprites (drei Html caused removeChild errors on unmount).

## Technology Radar + Idea to Production (Phase 1.2)

### Technology Radar (`/radar`, `src/features/radar/`)
- Curated watchlist (`watchlist.ts`, 38 technologies, editorial text only, no numbers). Live data comes from public APIs called straight from the browser, no keys: GitHub REST (stars, pushed/created dates, search for new repos), npm Downloads, Hacker News Algolia, DEV Community (on card open).
- `cache.ts`: localStorage cache with TTL (GitHub 6h, npm 12h, HN 2h, DEV 6h), stale fallback (old copy flagged STALE), and a 5-minute minimum age for manual refresh. `api.ts` tracks the GitHub rate-limit headers and refuses to spend the last 5 requests.
- Data states shown everywhere: LIVE, CACHED, STALE, UNAVAILABLE, PLANNED. There is no DEMO data in the radar.
- `metrics.ts` holds every rule and threshold (exported as `RULES`, shown on the page): trend score = weighted average of available signals only; status New / Rising / Popular / Stable; alert rules R1 (new repo >= 2,000 stars in 90 days, GitHub search), R2 (npm growth >= +25% and >= 100,000 downloads), R3 (>= +10% stars between this browser's own snapshots >= 14 days apart).
- Stack Overflow survey: no live API exists, so no numbers are shown (marked PLANNED, link only).
- Alerts are stored in `dm.radar.alerts`, show in the bell, can be bookmarked or dismissed, and can generate a template roadmap that links to existing courses. The dashboard card only refreshes in the background if the radar was loaded before.

### Idea to Production builder (`/build`, `/build/:id`, `src/features/builder/`)
- Rule-based (no AI): `analyze.ts` understands Hinglish/English ideas and shows the keywords behind every decision; `templates.ts` has 12 project templates; `generate.ts` produces architecture recommendation (monolith, modular, microservices, event-driven, serverless), ERD/DDL, API spec/OpenAPI, SRS, user stories, roadmap, estimates and security design; `codegen.ts` produces file trees, starter code (Laravel+React, Next.js+Prisma), terminal commands, vertical slices, git flow and an AI prompt (no model is called).
- Workspace tabs: Overview, Discovery (one question at a time), Requirements, Architecture, Database and API (with an in-browser MOCK API tester), UI/UX (clickable prototype, wireframe, tokens), Lifecycle (3D + 2D, 17 stages, per-project checklists), Workspace (files, editor, commands), Tasks and Issues (slices are verified only when all tasks and checks are done).
- Projects live in `dm.projects` (localStorage). Estimates use editable ASSUMPTIONS, not quotes.
- Client Simulator now has 7 scripted roles (client, PM, architect, UI/UX, developer, QA, security reviewer).
- Never executed or automated: deployments, destructive commands, real databases, real AI calls.

### Tests
- `npm test` (vitest, pool `vmThreads` because the default pools fail to start here): 43 unit tests in `src/tests/` (radar rules, cache fallback, rate-limit budget, idea analysis, generators, mock API, lifecycle content, regression of SQL engine, lessons and navigation).
- Browser end-to-end checks were run with scripted headless Chrome (not committed).

## Interview Mastery (Phase 1.3) - `/interview-mastery`, `src/features/mastery/`

- **Content schema** (`types.ts`): each `TopicDef` has theory (definition, purpose, working, real-world, advantages, disadvantages, limitations, architecture, internals), three answer levels (30-second, 2-minute, detailed) plus Hinglish and why/how/when, mistakes, best practices, related comparisons, a 3D/2D scene (reuses `LessonVisual`), a demo (code, commands, debugging, output notes, practice) and a question bank covering all 9 levels.
- **Full topics written (6):** JavaScript, React, Laravel, MySQL & SQL, REST APIs, Docker (about 12 questions each). Everything else in the requested list (HTML, CSS, TypeScript, Next.js, PHP, Python, Node.js, Java, C#, PostgreSQL, MongoDB, Redis, Kubernetes, AWS, AI, new radar technologies) is shown as PLANNED in the coverage matrix; no placeholder content exists for them. Add a topic by creating `topics/<name>.ts` and listing it in `topics/index.ts`.
- **Demo honesty:** runnable steps reuse `CommandList` (sandboxed JS iframe, in-browser demo SQL database, real fetch to a public API). Terminal-only steps are copy-only with expected output. JS demos in React/Laravel topics are labelled as models of a principle, not the framework. Unit tests execute every runnable demo and require the written expected output to equal the real output.
- **Evaluator** (`evaluate.ts`): local rule-based, NOT AI. Score = 60% concepts hit (regex per expected point), 20% clarity (length, sentences, connectors), 20% practical thinking (examples, trade-offs). Capped at 5 when fewer than 4/10 concepts are present and at 3 for very short answers. Missed points come with explanations and a follow-up. It cannot verify experience and can be fooled by keyword stuffing; the UI says so.
- **Interview Ready** (`readiness.ts`): all five criteria: theory ticked, every demo step done (run or ticked), at least 5 questions attempted across at least 3 levels, teach-back score at least 6/10, practical exercise passed. Practical is "auto-verified" only for exercises with a code runner (JavaScript, SQL); terminal-only topics are labelled "self-attested".
- **Mock interview** (`/interview-mastery/mock`): scripted question bank, one question at a time, scored, with missing points, ideal answer and a follow-up (not scored). Scores feed `weakTopics` in AppState like the older Interview page, which is unchanged.
- **Project interviews** (`/interview-mastery/projects/:id`): kit generated from the Real-World Projects data and Project Builder templates (architecture, why this tech, database, auth/RBAC, API, security, performance, testing, deployment, challenges) plus a walkthrough script full of `[placeholders]` and a warning not to claim experience the learner does not have.
- **Shared flags:** `hooks/useSharedFlags.ts` merges on write so several `CommandList`/`PracticeBox` instances on one page do not overwrite each other (this was a real bug found by the browser test).
- **Tests:** 110 unit tests now (`npm test`). Includes content completeness for every topic, demo output equals real execution, ideal answers satisfy their own scoring points, anti-gaming checks, readiness criteria, project kits and shared flags.

## Split-screen learning UI (Phase 1.4)

- **Layout** (`features/learning/LearningWorkspace.tsx`, `components/layout/SplitPane.tsx`): left = exactly two tabs, Theory and Live Demo; right = persistent Live preview. Both tab panes stay mounted (hidden, not unmounted), so editors, outputs and progress survive tab switches, and the preview sits outside the tabs. The divider is draggable and keyboard adjustable (30-70%, saved in `dm.splitPct`, double-click resets). Below `lg` the panels stack with the preview first.
- **Used by** the Learn lesson page (`pages/Lesson.tsx`) and the Interview Mastery topic page (`pages/MasteryTopic.tsx`); no second implementation. Interview Mastery's question bank, teach-back and Interview Ready checklist are accordions inside the Theory tab so the layout keeps two tabs.
- **Live preview** (`LivePreview.tsx`): Visual (existing `LessonVisual`: 3D + synced diagram + click-to-explain), Output (real execution results published by `CommandList` / `PracticeBox` through `previewBus.tsx`), and Data (tables, keys and relationships of the demo database, shown for the MySQL lesson/topic). Terminal-only steps never produce output; nothing is simulated.
- **Theory to preview sync**: `LessonDef.stepNodes` maps each theory step to a scene node; clicking a step calls `LessonVisual`'s `focus` prop, and selecting a node in the preview highlights the matching step (`onNodeChange`). Topics without explicit steps use their scene nodes as steps.
- **Theory content** (`TheoryBody.tsx`): expandable sections, shown only where data exists. Lessons borrow extra theory (advantages, interview answers, mistakes, related questions) from a mapped Interview Mastery topic (`lessonTopics.ts`; `lsn-internet` is flagged as a loose match in the UI).
- **Kept**: previous/next, completion, progress, bookmark and notes (stored in the existing `bookmarks` / `notes` state), resume, routes and localStorage keys.
- **Dashboard/sidebar**: Continue Learning hero (course, lesson, progress, primary button), real stats separated from a dashed "Platform targets (PLANNED)" strip, Radar and Project Builder cards side by side, merged activity/revise cards. Sidebar has a primary Start/Resume button and collapsible groups (state in `dm.navOpen`; the group with the current page stays open).
- **Tests**: 117 unit tests (`src/tests/ui.test.ts` covers split clamping, the preview bus, the two-tab structure and step/node mapping). Note: the reference screenshot mentioned in the request was not attached, so the existing design language was kept.

## Cloud & Hosting Academy (Phase 2.1) - `/cloud`, `src/features/cloud/`

- `providers.ts`: 12 providers; `verifiedOn` is null until a real check is recorded (UI shows "Not yet verified"); services only for the 4 providers named in the spec and flagged unverified. No logos, prices, regions or limits are stored.
- `hostingerLaravel.ts`: the workflow (20 `WorkflowStep`s + `SCENE`). Types in `workflowTypes.ts`. Each step carries `sources` (kind: hostinger-official / vendor-official / generic-linux, URL, checkedOn, page date) and an `unverified` list. Sources were fetched on 2026-11-14: Hostinger Laravel tutorial (2023-12-14, Apache, Ubuntu 22.04), SSH, backup/restore, VPS dashboard and domain-pointing (2018) pages, Laravel 12 deployment docs, Certbot Nginx/snap page.
- Workflow status is REVIEW NEEDED by design (see README). Findings worth remembering: Hostinger's article uses Apache, installs `php` unversioned (Ubuntu 22.04 default may be < Laravel 12's PHP 8.2), gives no MySQL user commands and no SSL steps; Hostinger menu labels differ between pages ("VPS information" tab vs Overview details card).
- `pages/CloudWorkflow.tsx` reuses `LessonVisual` (3D + diagram) via a new optional `SceneNode.fails` field ("If it fails" panel). Commands are copy-only; there is no execution path, no account connection and no secret input anywhere.
- Tests: `src/tests/hostinger.test.ts` (20) and `cloud.test.ts` (4): stage order, bilingual fields, no prices/screenshots/secrets, only documentation IPs, command risk classification (ufw enable, migrate:rollback, DB restore must be destructive with warnings; SSH allowed before ufw enable), Nginx/PHP version consistency, scene order and failure text. Total 141 unit tests.
- Browser check (headless Chrome via DevTools protocol): no horizontal overflow at 390/768/1400 px on /cloud, /cloud/hostinger and the workflow; step navigation 1-20, checklist persistence and language persistence worked. Not done: other browsers, real device, accessibility audit.

## Source audit against the "Complete Interactive Academy" master prompt (2026-11-14)

Verified from source, not from earlier plans:
- ~8.8k lines of TS/TSX; 36 nav items; 3 full Learn lessons (internet, laravel, mysql) plus the Hostinger Laravel VPS workflow (20 stages); 6 full Interview Mastery topics (docker, javascript, laravel, mysql, react, restapi); 16 academy pages (mostly lightweight).
- No global English/Hinglish setting exists in AppState (the Hostinger workflow has its own `dm.lang.cloud` toggle only). Lesson text is Hinglish-first.
- Not installed (so these features do not exist): mermaid, any PDF library, sandpack, pyodide, sql.js, @xyflow/react, jszip (ZIP export), radix/shadcn. SQL labs use the project's own small engine; project "workspace" files are generated text, not runnable projects.
- Not present at all: Resource Hub, Design Studio, multi-stack selector/full-stack generator with runnable code, frontend/backend integration visualizer, PDF generator, ZIP export, freshness engine, AWS workflow, Show-Me-Exactly-How status tracking (Not Started/In Progress/Completed/Verified).

## Phase 1 vertical slice (2026-11-14)

- `AppState` gained `lang`/`setLang` (`dm.lang`, validated by `normalizeLang`; first run inherits the old `dm.lang.cloud` value). `<html data-lang>` mirrors it. `resetAll` clears it like every `dm.*` key.
- `data/nav.ts`: `NAV` (36 pages, unchanged, still has `group`) plus `SECTIONS` (16), `sectionForPath`, `isActivePath`. Sidebar collapse state moved to `dm.navOpen2` (old `dm.navOpen` held the previous group names and is ignored).
- `features/roadmap/paths.ts`: pure logic (stats, filters, lanes, recommendNext) used by Roadmap and Dashboard; `pages/Roadmap.tsx` is the new card/path UI. No new dependencies.
- Tests: `src/tests/phase1.test.ts` (14) plus the nav-count regression test; 155 unit tests total.
- Browser check (headless Chrome via DevTools protocol, 390/768/1400 px): no horizontal overflow on /, /roadmap, /settings, /learn/lsn-internet and the Hostinger workflow; exactly 16 sidebar sections; language switch persisted across reload with progress and notes untouched; roadmap card -> three lanes, level filter, search ("docker" -> only Docker) and topic modal worked; mobile drawer lists the same 16; no page errors. Not checked: other browsers, real devices, screen-reader behaviour.
- Known rough edges: on a 390 px screen the header search box is very narrow (placeholder truncated); the "Start Learning" section repeats its name as its first item; Dashboard "Lessons completed" (91 lessons incl. academy pages) and the path strip (12 roadmap sample lessons) count different things.

## Phase 2 vertical slice (2026-11-14)

- `features/roadmap/`: `meta.ts` (objectives, prereqs, related per technology; `PROFESSIONAL_CATEGORIES`; `TOPIC_LINKS` to real lessons), `graph.ts` (depths, before/after, layout; returns null on a cycle), `paths.ts` (4 levels via `levelOf`, stats, filters, lanes, `recommendNext`, `techProgress`), `modes.ts` (modes derived from lesson / interview-topic data), `TopicModes.tsx`, `RelationMap.tsx`.
- Rules enforced by tests (`phase2.test.ts`, 17): metadata covers all 35 technologies; no cycle; ids exist; >=3 concrete objectives; layout has no overlap; planned topics never complete; every `TOPIC_LINKS` entry is an available topic pointing at an existing lesson / interview topic; derived counts equal the lesson data. Two data issues were caught by these tests while writing them (a redundant related edge and two too-thin objectives) and fixed.
- Dashboard/Roadmap level UI now shows four levels. Sidebar: `NavSection.itemLabels`; header: `useNarrow()` placeholder and theme toggle hidden below `sm`.
- Verification (headless Chrome via DevTools protocol): no horizontal overflow at 390/768/1400 on Dashboard, Roadmap (cards and map), Settings, the Internet lesson and the Hostinger workflow; search placeholder fits at 360/390/768/1400; 35 map nodes; selecting React highlights 4 before, 2 after, 1 related; objectives, prerequisite chips and keyboard selection work; modal shows real lesson counts for "How the Internet Works" and "Not available yet" with no complete button for a planned topic; a stored completion of a planned topic is ignored; Hinglish keeps the page working; Phase 1 browser suite re-run clean; no page errors. 172 unit tests, build OK, no new lint warnings in touched files (20 pre-existing warnings overall).
- Not verified: other browsers, physical devices, screen readers. Not started: Phase 3 (HTML/CSS/JavaScript experience).
## Phase 3 vertical slice: HTML Course (2026-11-14)

- `src/features/html/`: `types.ts`, `content/lessons1-4.ts` (8 lessons, every text as `{en, hi}`), `domModel.ts` (real-parser tree + start-tag source mapping; `scanStartTags`), `explain.ts`, `progress.ts` (completion rules, `runChecks`), `helpers.ts` (check helpers, `toScene`), UI `HtmlTheory/HtmlDomLab/HtmlPractical/HtmlShowMe/HtmlQuiz.tsx`; pages `HtmlCourse.tsx`, `HtmlLessonPage.tsx`; routes `/html`, `/html/:lessonId`; NAV now 37 items (HTML Course sits in the "Start Learning" section).
- Roadmap: `TopicLink` gained `html` and `verified`; "Forms & Validation" became an available topic (it now has a real lesson); `modes.ts` derives the HTML lesson's Theory / 3D / Practical info from lesson data.
- State: `dm.html.progress` = `{ [lessonId]: { code, practicePassed, solutionViewed, quizBest, quizAttempts, completedAt } }`.
- Tests: `html.test.ts` (65) plus updates to regression/phase2 tests: 237 unit tests. For every lesson the reference solution passes all checks, the starter fails at least one, an almost-empty page passes none, and 18 targeted mutations (e.g. removing `rel`, `lang`, a caption) are each caught by the intended check. Also covered: DOM model (implied html/head/body/tbody, quoted `>`, script contents, void elements, order/depth), progress rules (opening completes nothing, both task and quiz required), scenes (order, bilingual text, SEO copy makes no ranking promise). Two test-design bugs were found and fixed while writing them.
- Browser verification (headless Chrome via DevTools protocol, 390/768/1400): no page-level horizontal overflow on /html and every tab of a lesson at all three widths; full learner flow on "Semantic HTML": starter 0/7 checks, solution 7/7, a 0% quiz does not complete, task alone does not complete, 75% quiz plus task completes, `dm.completed` gets the roadmap topic, roadmap shows Completed and no manual button; DOM lab: restart, step-by-step, implied nodes flagged, source highlight, tree row details, Play/Pause, editing the source updates the tree; Show-me: 4 sandboxed live outputs and "Try this code" hands code to the editor; script code waits for Run; Show solution records "Solution viewed"; arrow-key tab navigation; Hinglish switch; no page errors. A real defect found and fixed: `Card` ignores `aria-label`, so labelled regions were rebuilt as plain elements.
- Not verified: other browsers, physical devices, screen readers (only ARIA roles/labels and keyboard tab navigation were tested); Hinglish copy not reviewed by a native speaker.
- Not started (by instruction): CSS, JavaScript, later phases.
## Phase 4 vertical slice: CSS Course (2026-11-14)

- `src/features/css/`: `types.ts` (`CssLesson`, `CssCheck`, `CssCtx`, fixtures), `cssRun.ts` (render in an `allow-same-origin`, no-scripts iframe, `makeCtx`, `evaluateCss`, helpers: `toRgb`, `effectiveBg`, `textRect`, `resolvePx`, `ruleText`, `withForcedFocus`), `cssLogic.ts` (specificity, cascade winner, cubic-bezier/steps, WCAG contrast, box model), `code.ts`, `content/lessons1-5.ts` (14 lessons, every text `{en, hi}`), `content/fixtures1.ts` + `F2..F5` (alternatives and deliberate failures per lesson), `CssPractical.tsx`, `CssShowMe.tsx`, `visuals/*` (BoxModel, Cascade, Flex, Grid, Responsive, Positioning, Animation, Selector, Inspector; hooks in `hooks.ts`), `selfTest.ts`. Pages `CssCourse.tsx`, `CssLessonPage.tsx`, hidden `CssSelfTest.tsx` at `/selftest/css`. Shared with HTML: `HtmlTheory` (now takes `all`/`base`), `HtmlQuiz`, `progress.ts` (`statusFor`).
- Roadmap: `TopicLink.css: string[]`; "Flexbox & Grid" -> [flexbox, grid], "Responsive Design" -> [responsive] (now an available topic); modal shows per-lesson modes derived from lesson data. NAV is 38 items.
- State: `dm.css.progress` (code is `JSON.stringify({html, css})`).
- Tests: `css.test.ts` (28): structure, bilingual completeness, fixtures (>= 1 alternative, >= 5 deliberate failures per lesson, every check covered, no no-op fixtures), sandbox safety scan and style-escape check, specificity/cascade/easing/contrast/box-model logic, progress and roadmap rules. 265 unit tests in total. Browser self-test: 14 lessons, 75 checks, 23 alternative solutions, 111 deliberate failures, 23 engine-agreement cases, all passing in headless Chrome 156.
- Real findings while building (all fixed): a deliberate-failure fixture showed "A on top" passing when cards did not overlap (check now uses the true intersection rectangle); custom properties keep `1rem` as written so lengths are resolved by the browser (`resolvePx`); a `var()` test matched a different rule (now `ruleText` of the target rule); `:focus` never matches in an unfocused page (probe: `document.hasFocus()` false), so focus styles are applied through a marker class; an iframe border took 2px off the viewport so `(min-width: 900px)` read off at 900px (frame now uses an outline).
- UI verification (headless Chrome via DevTools protocol, 390/768/1400): no overflow in 50 tab views at each width (10 lessons x 5 tabs) and the overview; full flow on Flexbox (starter 3/7, deliberately broken 5/7 with exactly the two intended failures, a different valid solution typed into the real editor 7/7, reference 7/7, quiz 0% does not complete, 100% completes) and Grid; the roadmap topic stayed incomplete after Flexbox and completed only after Grid; modal has both lesson links and no manual button; viewport presets, click-to-inspect with real contrast, box model calculated = measured in both box-sizing modes, cascade prediction = browser result, stacking order with and without a stacking context, animation calculated = measured at the scrubbed time, selector matching, Show-me "Try this code", only `allow-same-origin` frames on the page, Hinglish, no page errors.
- Not verified: other browsers, physical devices, screen readers. Not started (by instruction): JavaScript and later phases.
## JavaScript course (Phase 5) - `/javascript`
- **Status:** infrastructure + the **9 Beginner lessons** are implemented and verified. The 11 Intermediate and 12 Advanced topics are **not written** (planned). See `docs/javascript-course.md`.
- **Sandbox:** `iframe sandbox="allow-scripts"` (opaque origin) + strict CSP + app-page `frame-src` lockdown (in `index.html`) + parent-side timeout/limits. Details, the 21 attack tests and the honest limitations (Chrome-only verification, no memory limit) are in `docs/SANDBOX_SECURITY.md`.
- **Checks** run inside the sandbox on the learner's own program; every check must be broken by a deliberate failure (enforced by unit and browser tests). Labs predict results with a model and are compared with a real sandbox run.
- **Completion:** practical checks passed (finished run) AND quiz >= 70%; no manual button; progress in `dm.js.progress`; roadmap topic "Variables, Functions & Arrays" completes only after its five lessons.
- **Tests:** 292 unit tests; `npm run test:browser:js` and `npm run test:browser:ui` (Playwright with system Chrome). New dependency: `playwright-core` (Apache-2.0, dev only), see `docs/DEPENDENCIES.md`. No external API is used (`THIRD_PARTY_API_INVENTORY.md`).
- **Changed outside the course (minimal):** `index.html` (frame-src CSP), `App.tsx`/`nav.ts` (routes, nav item), `roadmap/meta.ts|modes.ts|TopicModes.tsx` (JS links), two existing tests (nav count, topic-link shape; the jsdom CSS test got a 30 s timeout because it timed out at 5 s on this machine).
