import { defineConfig } from 'vitest/config'

// Separate from vite.config.ts so unit tests do not load the React/Tailwind plugins.
// pool 'vmThreads': the default worker pools fail to start in this environment (vitest 5.1.0 + Node 24).
export default defineConfig({ test: { environment: 'node', pool: 'vmThreads', include: ['src/tests/**/*.test.ts'] } })
