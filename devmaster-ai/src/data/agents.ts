export interface Agent { name: string; role: string; skills: string[]; sample: string; reply: string }

const ag = (name: string, role: string, skills: string[], sample: string, reply: string): Agent => ({ name, role, skills, sample, reply })

export const AGENTS: Agent[] = [
  ag('Software Architect', 'Designs overall structure, modules and technology choices.', ['HLD', 'Patterns', 'Trade-offs'], 'Which architecture for a School ERP?', 'Start with a modular monolith: Students, Fees, Attendance and Exams as separate modules sharing one database. Split into services only when scale demands it.'),
  ag('Project Manager', 'Plans milestones, estimates and tracks delivery.', ['Scrum', 'Estimation', 'Risk'], 'Plan a 6-week MVP.', 'Week 1 requirements, 2 auth + core data, 3-4 main modules, 5 QA + fixes, 6 deploy + handover.'),
  ag('Requirements Engineer', 'Turns client ideas into clear, testable requirements.', ['User stories', 'Acceptance criteria'], 'Write a story for fee payment.', 'As a parent, I want to pay fees online so that I get an instant receipt. Acceptance: payment status updates and receipt is emailed.'),
  ag('UI/UX Designer', 'Creates flows, wireframes and design systems.', ['Figma', 'Accessibility', 'Tokens'], 'Improve my dashboard.', 'Limit to 4 key stat cards, add clear hierarchy, ensure 4.5:1 contrast and provide empty states.'),
  ag('Frontend Engineer', 'Builds responsive, accessible interfaces.', ['HTML', 'CSS', 'JavaScript'], 'Make navbar responsive.', 'Use a mobile-first flex layout and toggle a drawer under 1024px with a button that has aria-label.'),
  ag('React Expert', 'Component architecture, hooks and state.', ['Hooks', 'Context', 'Performance'], 'When to use useMemo?', 'Only for expensive calculations or to stabilise references passed to memoised children. Measure first.'),
  ag('Next.js Expert', 'Routing, rendering modes and deployment.', ['App Router', 'SSR', 'ISR'], 'SSR or SSG for a blog?', 'SSG/ISR - content rarely changes, so pre-render and revalidate periodically.'),
  ag('PHP Expert', 'Modern PHP 8, security and performance.', ['PHP 8', 'Composer', 'PDO'], 'Safe DB query?', 'Use PDO prepared statements with bound parameters; never concatenate user input.'),
  ag('Laravel Expert', 'Laravel architecture, Eloquent and queues.', ['Eloquent', 'Policies', 'Queues'], 'Where to put validation?', 'In FormRequest classes; authorisation in Policies; controllers stay thin.'),
  ag('Python Expert', 'Scripting, automation and API services.', ['FastAPI', 'Pandas', 'Testing'], 'Read a CSV quickly?', 'Use csv.DictReader for small files or pandas.read_csv for analysis.'),
  ag('Node.js Expert', 'Express/Nest APIs and tooling.', ['Express', 'npm', 'Streams'], 'Structure an Express app?', 'routes -> controllers -> services -> repositories, with centralised error middleware.'),
  ag('Database Expert', 'Schema design, indexing and query tuning.', ['MySQL', 'Postgres', 'Indexes'], 'Index for student search?', 'Add an index on (class_id, name) and verify with EXPLAIN.'),
  ag('API Engineer', 'REST design, versioning and documentation.', ['REST', 'OpenAPI', 'Auth'], 'Version my API?', 'Prefix with /api/v1 and document deprecations; never break v1 contracts.'),
  ag('Security Auditor', 'Finds and fixes vulnerabilities.', ['OWASP', 'Auth', 'Hardening'], 'Audit my login.', 'Check rate limiting, argon2/bcrypt hashing, secure+HttpOnly cookies, generic error messages and 2FA option.'),
  ag('DevOps Engineer', 'CI/CD, servers and monitoring.', ['Linux', 'Nginx', 'CI/CD'], 'Automate deploys?', 'Use a pipeline: test -> build -> deploy to staging -> manual approval -> production with rollback.'),
  ag('Cloud Engineer', 'Cloud architecture and cost control.', ['AWS', 'Azure', 'GCP'], 'Cheapest hosting?', 'A small VPS or managed container service; add budget alerts before anything else.'),
  ag('SEO Expert', 'Technical and on-page SEO.', ['Metadata', 'Sitemap', 'Vitals'], 'Improve ranking?', 'Fix title/description, add sitemap, improve LCP and add structured data.'),
  ag('AI/RAG Engineer', 'LLM apps, retrieval and agent workflows.', ['Prompts', 'Embeddings', 'Evals'], 'Build doc Q&A?', 'Chunk docs, embed, store in a vector index, retrieve top-k and answer with citations.'),
  ag('Mobile Developer', 'Flutter and React Native apps.', ['Flutter', 'React Native', 'Expo'], 'Flutter or RN?', 'Choose React Native if your team knows JS/React; Flutter for custom UI and strong performance.'),
  ag('QA Engineer', 'Test strategy and automation.', ['Unit', 'E2E', 'API tests'], 'Test pyramid?', 'Many unit tests, fewer feature/API tests, a handful of E2E tests for critical journeys.'),
  ag('Code Reviewer', 'Reviews for correctness and maintainability.', ['Refactoring', 'SOLID', 'Readability'], 'Review checklist?', 'Correctness, tests, naming, error handling, security, performance and docs.'),
  ag('Documentation Expert', 'READMEs, API docs and runbooks.', ['Markdown', 'Diagrams', 'ADR'], 'README sections?', 'Overview, setup, env vars, scripts, architecture, testing, deployment and troubleshooting.'),
]
