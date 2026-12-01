# Testing

```bash
npm install
npm test                 # Vitest unit + content tests (292 tests, includes 27 JavaScript-course tests)
npm run build            # tsc -b + vite build  (required before browser tests)
npm run lint             # oxlint: 20 pre-existing warnings, none from the JavaScript course
npm run test:browser:js  # REAL browser: 21 sandbox attack tests + network/download/popup monitoring + every lesson (reference, starter, alternatives, deliberate failures, lab-vs-runtime comparisons)
npm run test:browser:ui  # REAL browser: all five modes of every lesson in English and Hinglish, practical/quiz/completion flow, infinite-loop termination, roadmap integration, overflow at 390/768/1400 px
npm run test:browser     # (existing) CSS course self-test
```

Browser tests use **Playwright (`playwright-core`) with an installed Chrome or Edge**; set `CHROME_PATH` to choose one. They start `vite preview` themselves. `ONLY_SECURITY=1 npm run test:browser:js` runs only the attacks.

What is verified where:
- **jsdom / Node (unit):** content completeness and bilingual text, check well-formedness, no answer-matching, fixture coverage, CSP/sandbox attribute properties, HTML-escape safety (parsed with a real HTML parser), lab models, completion gating, roadmap links.
- **Real browser:** everything that depends on the engine: sandbox isolation, termination, CSP, checks against real runs, UI flows, layout.

Observed during development: the attack run is timing-sensitive on a heavily loaded machine (one earlier run had 3 timing failures that did not reproduce in three reruns; the flood case was made lighter and more tolerant afterwards).

## Not verified
Firefox, Safari, mobile browsers and physical devices were **not** tested; responsive checks used Chrome viewport emulation at 390, 768 and 1400 px.
