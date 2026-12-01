# JavaScript course: sandbox security

Learner code is **untrusted input**. It never runs in the application's own JavaScript context.

## Architecture

1. **Opaque-origin frame.** Code runs in an `<iframe sandbox="allow-scripts">` created by `src/features/js/sandbox.ts`. There is no `allow-same-origin`, so the frame has an opaque origin: it cannot read the app's DOM, cookies, `localStorage`, IndexedDB, service workers or tokens, and cannot call the app's same-origin APIs. No `allow-popups`, `allow-downloads`, `allow-top-navigation`, `allow-modals`, `allow-forms` or `allow-pointer-lock`.
2. **Strict CSP inside the frame** (`SANDBOX_CSP` in `sandboxDoc.ts`): `default-src 'none'`, `connect-src 'none'` (no fetch / XHR / WebSocket / beacon), no external scripts, styles, images or fonts, no nested frames, objects or workers, `form-action 'none'`, `base-uri 'none'`, and **no `unsafe-eval`** (so `eval` and `new Function` fail). The CSP `<meta>` is the first element, before any learner content; extra CSP tags can only tighten it.
3. **Frame lockdown on the app page.** `index.html` carries `frame-src 'self' about: blob: data:`. Verified in Chrome: **without it a sandboxed frame can navigate itself to an external URL and that request reaches the host** (an exfiltration channel). With it the request is blocked. Running code is **disabled** if the page does not have this policy (`navigationLockdownActive()`). If you deploy behind a server that sets its own CSP header, keep a `frame-src` that does not allow external sites.
4. **Parent-side limits** (`LIMITS`): 4 s wall-clock timeout (the frame is removed, which terminates its scripts), 300 console lines / 20,000 characters / 2,000 characters per line, a second `load` event (navigation or reload) terminates the frame, more than 50 untrusted messages terminate the frame, messages are accepted only from that frame's `contentWindow` carrying a per-run random token.
5. **No real network.** `fetch` inside the sandbox is a **mock server** whose routes come from the lesson. `localStorage` / `sessionStorage` are **in-memory shims** (real storage is unavailable to an opaque origin). `alert` / `confirm` / `prompt` are redirected to the console.
6. **Checks run inside the frame**, on the learner's own program (see `docs/javascript-course.md`).

## Verified by deliberate attacks (real Chrome, Playwright)

`npm run test:browser:js` runs 21 attack cases (`src/features/js/securityTests.ts`) plus network, download and popup monitoring:

| Attack | Result |
|---|---|
| infinite loop at top level; infinite loop that logs forever | frame terminated at the limit; parent page stays responsive (heartbeat measured); no frame left in the DOM |
| 30,000 large `console.log` calls | output capped, truncation flagged |
| unbounded recursion; impossible allocation | reported to the learner as `RangeError` |
| `window.parent` / `window.top` DOM, globals and `localStorage` | `SecurityError`; a planted secret never appears in the sandbox |
| own storage, cookies, IndexedDB, service worker | empty shim / blocked |
| `fetch` to an external host | answered by the mock (404), never the network |
| `XMLHttpRequest`, `WebSocket`, `sendBeacon`; external `<img>`, `<script>`, `<link>` | CSP violations recorded; the browser reports 0 external requests **answered** |
| `eval`, `new Function` | `EvalError` |
| `location.href` to an external site; `<meta http-equiv=refresh>`; `top.location` | frame terminated; parent URL unchanged; no external request answered |
| `window.open`, forced download, `alert/confirm/prompt` | blocked / intercepted; 0 popups, 0 downloads |
| `new Worker(...)` | blocked by `worker-src 'none'` |
| forged result messages + message flood | forged passes ignored; flood terminates the frame |
| a wrong function / a valid alternative function | check fails / passes correctly |

## Capabilities that are intentionally disabled
- Real network access (fetch/XHR/WebSocket), external files and CDNs: it cannot be made safe without a server-side proxy. Lessons use the mock server.
- Real storage, cookies, popups, downloads, modals, workers, `eval`, top-level navigation.
- Third-party APIs: none are used.

## Limitations and unverified areas (stated honestly)
- **Verified only in headless Chrome 156 on Windows.** Termination of a runaway loop without freezing the page relies on the browser placing the sandboxed frame so that it cannot block the app's main thread. That held in Chrome; **it is not verified in Firefox, Safari or Edge**, where an infinite loop could freeze the tab.
- **Memory exhaustion is not limited**: the browser, not this app, bounds memory. A huge allocation is reported as an error in tests, but sustained allocation was deliberately not tested because it can destabilise the host machine.
- The frame lockdown uses a `<meta>` CSP, which does not support every directive. A response header is stronger and recommended in production.
- Learner code can read its own harness-visible state and could deliberately cheat its own checks (for example by overwriting globals). The checks are a learning aid, not an exam-proctoring system.
- Not independently audited. Do not describe this as "unbreakable".
