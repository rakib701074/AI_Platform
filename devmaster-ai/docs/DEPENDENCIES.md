# Dependencies and licenses

## Audit before adding anything (JavaScript course)
The course reuses what was already installed: **CodeMirror** (`@uiw/react-codemirror`, `@codemirror/lang-javascript|html|css`), **React Three Fiber / drei / three** (3D), **Vitest** and **jsdom** (unit tests), **Framer Motion**, **Recharts**, **Tailwind**. No editor, diagram or sandbox library was added: the sandbox is the browser's own `iframe sandbox` + CSP, and diagrams are plain React.

## Added in this phase
| Package | Kind | Version | License | Why | Notes |
|---|---|---|---|---|---|
| `playwright-core` | devDependency | 1.65.1 | Apache-2.0 | Real-browser tests (`npm run test:browser:js`, `test:browser:ui`) | No runtime dependencies; no browsers are downloaded (uses your installed Chrome/Edge); not bundled into the app; `npm audit`: 0 vulnerabilities; last published 2026-11-14 |

Not added: Mermaid (diagrams are small React components), `acorn`/AST tools (loop guards were not needed because termination is done by removing the frame), any API client.

## Checks
- `npm audit`: found 0 vulnerabilities (after the addition).
- Bundle size: no change to the app bundle from `playwright-core` (dev only). The 3D stack scene is lazy-loaded with the lab.
- Lazy loading: the lab views and the 3D scene load on demand.
- Compatibility: React 19, Vite 8, Node 24, TypeScript 7 as in the existing project.

## Known test-environment note
Vitest's default worker pools do not start in this environment, so `vitest.config.ts` uses `pool: 'vmThreads'` (unchanged from earlier phases).
