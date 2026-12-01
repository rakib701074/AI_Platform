# JavaScript course (`/javascript`)

Same five learning modes as the HTML and CSS courses, English and Hinglish (global language switch), and the same completion rule.

## Status (honest)
Implemented and verified: the **Beginner level, 9 lessons**: Introduction, Variables, Data types and conversion, Operators, Conditions and switch, Loops, Functions and scope, Arrays and objects, Strings and template literals.

**Not yet written (planned, not started):** the 11 Intermediate topics (DOM, events, forms, array methods, destructuring/spread/rest, modules, error handling, JSON and storage, dates and regular expressions, asynchronous JavaScript, promises/async-await/fetch) and the 12 Advanced topics (execution context, hoisting and closures, `this`/call/apply/bind, prototypes, event loop, memory, performance, security, Web APIs, testing and debugging, modern patterns, application architecture). The infrastructure for them exists (labs for the event loop, closures, DOM events, promises and modules, the mock `fetch`, the in-sandbox module loader) but **no lesson content for them exists, so the course page lists only the 9 real lessons**.

## Modes
1. **THEORY**: explanation, terms, mistakes and fixes, best practices, security and performance notes (reuses `HtmlTheory`).
2. **3D WORKING**: an interactive lab per lesson. Every lab has a *model* (what it predicts) and generates real JavaScript that is run in the sandbox; the UI shows predicted vs real output and whether they match. 3D is used only for the call stack and the process scene.
3. **PRACTICAL LIVE**: HTML + CSS + JavaScript editor (CodeMirror), Run, Reset, starter examples, responsive preview, console, error display, task checks, solution viewing (tracked).
4. **SHOW ME HOW**: numbered steps; each step's output is produced by really running its code; "Try this code" loads it in the editor.
5. **QUIZ & PROGRESS**: 4 questions per lesson (correct option position varies), pass mark 70%.

## Completion rule
A lesson is complete only when **every practical check passed on the learner's own code in a finished sandbox run AND the quiz is at least 70%** (`isComplete`, shared with HTML/CSS). Opening a lesson or viewing the solution completes nothing and there is no manual button. Progress key: `dm.js.progress` (HTML and CSS keys are untouched). The roadmap topic *Variables, Functions & Arrays* completes automatically when all five lessons that name it are complete.

## How checks work
Each check is JavaScript source (`test`, the body of an async function receiving `t`) executed **inside the sandbox after the learner's code ran**. It calls the learner's functions with several inputs (including edge cases and inputs that expose hard-coded answers), inspects the DOM, console and errors, and returns truthy. Helpers: `t.logs`, `t.errors`, `t.$`, `t.$$`, `t.fn`, `t.eq`, `t.raises`, `t.click`, `t.input`, `t.fire`, `t.sleep`. Use bare identifiers for `let`/`const` bindings.

## Adding a lesson
1. Add a `Def` in `src/features/js/content/lessonsN.ts` (compact `[English, Hinglish]` tuples, `mk()` builds the lesson and fixture) and register it in `content/index.ts`.
2. Provide `alts` (valid alternatives) and `bad` (deliberate failures) so **every check is broken by at least one failure**.
3. Run `npm test`, `npm run build`, then `npm run test:browser:js`.

## Files
`src/features/js/` (`types`, `sandboxDoc`, `sandbox`, `visualLogic`, `JsPractical`, `JsShowMe`, `lessonsSelfTest`, `securityTests`, `visuals/`, `content/`), `src/pages/Js*.tsx`, `scripts/browser-selftest-js.mjs`, `scripts/browser-ui-js.mjs`.
