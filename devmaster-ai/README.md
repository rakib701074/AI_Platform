# DEVMASTER AI - All-Rounder Developer Academy (Phase 1 MVP)

**Learn It. Visualize It. Build It. Test It. Deploy It. Explain It.**

A frontend-only MVP: Vite + React 19 + TypeScript + Tailwind CSS v4 + React Router + Framer Motion + Three.js / React Three Fiber / Drei + Recharts + CodeMirror. No backend; demo progress, notes, bookmarks, activity and theme live in `localStorage` (keys prefixed `dm.`).

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint
npm test         # 292 unit tests (vitest)
npm run test:browser:js   # real-browser sandbox attacks + every JS lesson (Playwright + your Chrome)
npm run test:browser:ui   # real-browser UI flow of the JS course
```

## What works (real, in-browser)

- **Split-screen learning UI**: every lesson and interview topic has Theory | Live Demo tabs on the left and a persistent Live preview (3D + diagram, real run output, demo-database tables) on the right; resizable on desktop, stacked on mobile.
- **Start Learning** (`/learn`): Course → Module → Lesson with Resume. Each lesson screen shows Learn, Live Code (copyable commands), a synced 3D view + 2D diagram + click-for-details panel, and a Practice exercise. 3 lessons: Internet & Website, Laravel request, MySQL relationships. Add lessons by creating a file in `src/features/learning/lessons/` and listing it in `courses.ts`.

- **JavaScript Course** (`/javascript`): 9 Beginner lessons with the five modes (Theory, 3D Working labs checked against real runs, a sandboxed HTML/CSS/JS editor with checks that run your own code, Show Me How, Quiz). Intermediate and Advanced lessons are NOT written yet. See `docs/javascript-course.md`, `docs/SANDBOX_SECURITY.md`, `docs/TESTING.md`.
- **Technology Radar** (`/radar`): 38 watched technologies with LIVE/CACHED/STALE data from GitHub, npm, Hacker News and DEV Community (free APIs, no keys), transparent trend score and alert rules, filters, manual refresh, notifications and generated learning roadmaps.
- **Build Any Software Project** (`/build`): idea (Hinglish/English) to discovery questions, SRS, architecture, ERD, API spec, UI preview, tasks, 17-stage lifecycle (3D + 2D) and a project workspace. 12 templates. Rule-based, not AI.
- Client Simulator: 7 scripted roles.
- **Interview Mastery** (`/interview-mastery`): 6 full topics (JavaScript, React, Laravel, MySQL, REST APIs, Docker) with theory, three answer levels, live demos, a 9-level question bank, teach-back, mock interview, project walkthrough scripts and an Interview Ready checklist. Evaluation is rule-based, not AI. Other technologies are marked PLANNED.
- Dashboard, sidebar + mobile drawer, search, notifications, profile menu, dark/light theme, page transitions, loading/empty/success states
- Learning Roadmap: 35 categories / 70 topics; 10 have sample lessons, the rest are clearly marked **Planned**
- 16 academy pages (Web, Frontend, Backend, PHP & Laravel, React & Next.js, API, Security, System Design, UI/UX, Python & Node, Mobile & Desktop, SEO, Git, Linux & DevOps, Docker & Cloud, Testing) with completable, bookmarkable lessons
- 3D Visual Lab: "How a Website Request Works" (request + response, play/pause, restart, prev/next, speed, orbit/zoom, clickable nodes, Hinglish panel); 9 selectable flow demos (8 are 2D diagrams)
- Live Coding Lab: CodeMirror, HTML/CSS/JS runs in a sandboxed iframe (`sandbox="allow-scripts"`)
- MySQL Lab: a small custom SQL engine (SELECT/JOIN/WHERE/ORDER/LIMIT/COUNT, INSERT, UPDATE with PK/FK checks) over fictional data
- Interview prep (12 roles), Real-World Projects (8), Client Simulator, Documentation (Markdown + print-to-PDF), Progress & demo certificates, Settings (export/reset)

## MOCK / TEMPLATE / DEMO

- Builder: the API tester is an in-browser MOCK; generated code and documents are template text; the AI prompt builder does not call a model; estimates are editable assumptions
- Radar: the curated explanations are editorial; Stack Overflow survey numbers are PLANNED (none shown)

## DEMO only (clearly labelled in the UI)

- OTP / 2FA / password-reset flows (nothing is sent; no provider credentials exist)
- AI Project Builder (rule-based templates), AI Agent Team (22 agents, canned replies), AI Teacher (keyword answers), Interview scoring (keyword coverage, not AI), Client Simulator (scripted)
- PHP / Python / SQL in the Coding Lab are **not executed**

## Planned

Laravel 12 + MySQL 8 + Redis backend, real LLM integration (`/api/ai/*`), real OTP providers (SMTP/Resend, MSG91/Twilio, Meta WhatsApp), sandboxed code execution, 3D versions of the other 8 demos, full lesson content for all roadmap topics.

## Structure

`src/components/{layout,common,visual-lab}`, `src/pages`, `src/features/{coding-lab,database-lab,project-builder,...}`, `src/data` (all content), `src/lib` (app state), `src/hooks`, `src/types`.

## Cloud & Hosting Academy (`/cloud`)

- Provider marketplace (12 providers) with **neutral placeholder marks** (no official logos bundled) and "Not yet verified" badges. Only Hostinger has a workflow; AWS and the others are PLANNED.
- **Hostinger Laravel VPS** (`/cloud/hostinger/laravel-vps`): 20 stages, English and Hinglish, per-stage commands classified read-only / changes-server / destructive (all COPY-ONLY, never executed by this app), config examples, sample outputs (hand-written, labelled), errors, warnings, checklists (saved in `dm.cloud.hostinger.laravel`), per-step source links, and a 3D + 2D request-flow scene with a "If it fails" panel per component.
- Status is **REVIEW NEEDED**, not CURRENT: no real Hostinger screenshots (dashboard steps use labelled illustrations built from menu names read in Hostinger docs on 2026-11-14), Hostinger's own Laravel tutorial uses Apache (Nginx steps follow Laravel's docs), and some steps are standard Linux practice with no fetched source (listed per step as "Unverified").
- LIVE CONNECTED does not exist (no provider integration); nothing in this module touches a provider account.
- Not built yet: AWS and other providers, screenshot capture system, update/diff engine, provider comparison.

## Phase 1: language, navigation, Dashboard and Roadmap

- **Global language** (`lib/i18n.ts`, `AppState.lang`, key `dm.lang`): English / Hinglish selector in the header and Settings; persisted; corrupted values fall back to English; switching never touches progress, notes or bookmarks. It affects pages that have both versions (Dashboard headings and tiles, Roadmap labels, Hostinger workflow, sidebar "Planned" tag). Lesson and topic text elsewhere is still Hinglish-first, and the Roadmap says so in English mode. Code, commands and technical terms stay English.
- **Sidebar**: 16 sections (`SECTIONS` in `data/nav.ts`). Every existing page sits in exactly one section; routes are unchanged. Resource Hub and PDF Generator are shown as PLANNED rows that are not links (no pages exist for them); Design Studio holds the UI/UX academy and lists a planned website builder.
- **Dashboard**: learning-loop tiles (Learn, Visualize, Practice, Build, Deploy, Interview), a Beginner -> Intermediate -> Advanced progress strip computed from the real roadmap, and a recommended next topic.
- **Roadmap**: accordions replaced by technology cards (icon, level mix bar, lesson progress), a level progression header, search, availability filter, a recommended-next card, and a per-technology learning path in three Beginner -> Intermediate -> Advanced lanes. Topics keep the existing modal, notes, bookmarks and completion. Planned topics never count as completed.

## Phase 2: Visual Learning Roadmap

- **Four levels**: Beginner -> Intermediate -> Advanced -> **Professional**. Professional is a documented grouping rule (Advanced topics in software-architecture, system-design, devops, cloud, deployment, maintenance and cybersecurity); no topic data was re-tagged or invented.
- **Relationship map** (Roadmap > "Relationship map"): all 35 technologies in columns by prerequisite depth; selecting one highlights what to learn before it, what builds on it, and related technologies. Plain SVG, keyboard accessible, no new dependency.
- **Technology path panel**: learning objectives, prerequisites and "leads to" (each with real progress), and four level lanes.
- **Theory / 3D Working / Practical Live**: each topic's modal shows these three modes only for topics linked to real content (3 Learn lessons, 6 Interview Mastery topics); counts (steps, components, runnable vs copy-only commands) are read from that data. Topics with no lesson show "Not available yet" for all three and cannot be marked complete.
- **Completion**: only AVAILABLE topics can be completed; a stored completion for a planned topic is ignored everywhere.
- Fixes from Phase 1: header search placeholder now fits at 360/390 px (the theme toggle is hidden below 640 px and stays in Settings); "Start Learning" no longer repeats its own name ("Guided lessons").

## Known limitations (kept on purpose)

- English/Hinglish translations are incomplete on some lessons and topic summaries; the Roadmap says so in English mode.
- Other browsers, physical mobile devices and screen readers have not been verified (only headless Chrome via the DevTools protocol).
- The Dashboard "Lessons completed" count (all lessons, including academy pages) and the roadmap sample-lesson counts are different metrics.
- No decorative 3D hero is used or planned without educational purpose.
- Prerequisites, objectives and the Professional grouping are editorial choices by the project, not data from an external curriculum standard.
- Only 12 of 70 roadmap topics have a sample lesson; only 7 of them link to Theory/3D/Practical content.
## Phase 3: HTML Course (`/html`)

Eight complete lessons, Beginner to Advanced: how HTML works (text to DOM), elements and attributes, semantic structure, forms and validation, tables, accessibility, the head / metadata / SEO, and HTML5 features. CSS and JavaScript courses are **not built yet (PLANNED)**.

Every lesson has five modes:
- **THEORY**: objectives, prerequisites, sections with code, key terms, common mistakes, best practices and security / performance / accessibility / SEO notes, in English and Hinglish (the global language selector).
- **3D WORKING**: a **DOM lab** that parses the editable HTML with the browser's own parser (`DOMParser`) and animates the tree in creation order (Play, Pause, Prev, Next, Restart, speed, click a node). Each step names what the parser did and highlights the start tag in the source; nodes the parser added itself (html, head, body, tbody) are flagged. Lessons 1, 4, 6 and 7 also have a 3D process scene (bytes to pixels, form submission, DOM to assistive technology, how a search engine reads a page) with a "If it fails" panel per component.
- **PRACTICAL LIVE**: CodeMirror editor with a sandboxed `<iframe sandbox="allow-scripts">` preview (REAL execution, nothing simulated). Scripts and inline handlers run only when Run is pressed. Task checks read the learner's HTML with the browser's HTML parser; they never execute scripts and cannot judge design.
- **SHOW ME HOW**: numbered steps with code, a live-rendered "expected output" (not a screenshot), "Try this code in the editor", common mistakes and troubleshooting.
- **QUIZ & PROGRESS**: 4 questions per lesson with explanations; pass mark 70%.

**Completion rule**: a lesson is complete only when every practical check has passed on the learner's own code AND the quiz is passed (>= 70%). Opening a lesson or taking only the quiz completes nothing. Viewing the solution is recorded and shown ("Solution viewed"). Progress is stored in `dm.html.progress`. Completing "Semantic HTML" / "Forms & Validation" marks the matching roadmap topic complete automatically; those two topics have no manual "Mark as complete" button.

Dependencies: `jsdom` and `@types/jsdom` (both MIT) were added as **devDependencies only**, so tests can run every lesson's solution and starter through a spec-based HTML parser. They are not in the production bundle. No runtime dependency was added.

Known limitations: task checks verify structure only; the DOM lab's source mapping is a start-tag scan that is exact for the lesson demos (tested) but can mis-map unusual markup where the parser reorders nodes (for example content foster-parented out of a table); previews cannot submit forms or show popups by design; Hinglish text was written for this project and has not been reviewed by a native speaker.
## Phase 4: CSS Course (`/css`)

Fourteen lessons, Beginner to Advanced, with the same five modes as the HTML course: introduction and syntax, selectors and specificity, cascade and inheritance, the box model, colours and typography, display/positioning/stacking, Flexbox, CSS Grid, responsive design, transitions and animations, pseudo-classes and pseudo-elements, CSS variables, modern CSS (clamp, aspect-ratio, :has, container queries) and accessible/fast CSS. JavaScript is **not built yet (PLANNED)**.

- **THEORY**: objectives, prerequisites, sections with code, terms, mistakes, best practices and notes, English and Hinglish.
- **3D WORKING**: interactive labs driven by the real browser engine (an iframe) that show numbers the engine reports. Box model: exploded 3D layers with calculated vs measured sizes. Cascade: step-by-step winner (importance, inline, specificity, order) compared with the browser's real result. Flexbox and Grid: property-by-property application, axes, free space, resolved track sizes and "why does this seem to do nothing" notes. Responsive: a real resizable viewport with the stylesheet's media queries reported by the browser. Positioning: real paint order from hit-testing, with exploded 3D layers and stacking-context trapping. Animation: scrub a real transition or keyframe animation and compare the calculated and measured position. Selector matcher and a computed-style inspector (with a real WCAG contrast ratio). 3D is used only where depth explains something.
- **PRACTICAL LIVE**: HTML + CSS editors, sandboxed preview with viewport presets and slider, click-to-inspect computed values, live task checks.
- **SHOW ME HOW**: numbered steps with HTML + CSS, live-rendered expected output, "Try this code" and troubleshooting.
- **QUIZ & PROGRESS**: four questions per lesson, pass mark 70%.

**Checks verify the learner's own code.** Each check renders the learner's HTML + CSS in the real browser engine and reads computed styles, layout rectangles, media-query behaviour, hit-testing and the stylesheet, so any valid solution passes and the reference solution is not special. Frames use `sandbox="allow-same-origin"` with **no** `allow-scripts`: no script or event handler can run, but the page can read the frame.

**Completion rule**: practical checks AND quiz >= 70%; solution views are recorded; opening a lesson completes nothing. A roadmap topic that names several lessons ("Flexbox & Grid" = Flexbox + CSS Grid) completes automatically only when ALL of them are genuinely complete; "Responsive Design" has its own lesson. Those topics have no manual "Mark as complete" button. Progress key: `dm.css.progress`.

### Testing the computed-style checks

Computed styles, layout and media queries do not exist in jsdom, so the checks are proven in a **real browser**:

    npm run build
    npm run test:browser      # starts vite preview + headless Chrome/Edge (CHROME_PATH to choose)

It runs, for every lesson: the reference solution (must pass every check), the starter (must not), other valid solutions (must pass) and deliberate CSS failures (each must fail the intended check), requires every check to be covered by at least one deliberate failure, and compares the pure CSS logic used by the visuals (specificity/cascade, box-model arithmetic, easing, media queries) against the real engine. `npm test` (vitest) covers everything that does not need a browser, including a safety scan that no CSS-course frame allows scripts.

### Known limitations (kept on purpose)

- `npm run test:browser` needs a local Chrome or Edge and a production build; it is not part of `npm test`.
- Only Chrome (headless 156) was used. Other browsers, physical devices and screen readers have not been verified, and engine differences (for example `:has()` or container-query support) may change check results elsewhere.
- Hover and keyboard-focus states cannot be triggered in an unfocused frame, so focus checks apply the learner's own `:focus` / `:focus-visible` rules to the element under a marker class; hover checks inspect the stylesheet rule.
- Checks verify behaviour, not visual taste. The Hinglish text was written for this project and has not been reviewed by a native speaker.
- Frames can still load external images or fonts that the learner's CSS references (no scripts run).
- English/Hinglish translations are incomplete on some other lessons and topic summaries; Dashboard completion count and roadmap sample-lesson count remain different metrics.