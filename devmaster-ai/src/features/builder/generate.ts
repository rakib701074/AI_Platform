// Pure generators: project -> architecture, ERD, API, SRS, roadmap, estimates, security. Rule/template based, no AI.
import { templateById, type ArchId, type Template } from './templates'
import type { Project } from './types'

export const ARCHS: Record<ArchId, { name: string; summary: string; pros: string[]; cons: string[] }> = {
  monolith: { name: 'Monolith', summary: 'One deployable application with one database.', pros: ['Simplest to build, test and deploy', 'Cheapest to run', 'Easy debugging'], cons: ['Harder to scale parts independently', 'Large codebases need discipline'] },
  modular: { name: 'Modular monolith', summary: 'One deployable app, split into well-separated modules with clear boundaries.', pros: ['Simple deployment like a monolith', 'Clean module boundaries make later extraction possible', 'Good default for small teams'], cons: ['Needs discipline to keep modules decoupled'] },
  microservices: { name: 'Microservices', summary: 'Independent services, each with its own data, communicating over APIs/events.', pros: ['Independent scaling and deployment', 'Team autonomy'], cons: ['High operational complexity', 'Distributed data and debugging problems', 'Expensive for small teams'] },
  event: { name: 'Event-driven', summary: 'Components communicate through events/queues; heavy work runs in background consumers.', pros: ['Great for async pipelines and spikes', 'Loose coupling'], cons: ['Eventual consistency', 'Harder to trace and test'] },
  serverless: { name: 'Serverless', summary: 'Managed functions and managed services; pay per use.', pros: ['No server management', 'Scales to zero, cheap at low traffic'], cons: ['Cold starts and vendor lock-in', 'Local debugging is harder'] },
}

export function ctx(p: Project) {
  const a = p.answers
  return {
    scale: a.g3 ?? 'Under 1,000', timeline: a.g4 ?? '2-3 months', budget: a.g5 ?? 'Medium', team: a.g6 ?? '2-3 people', data: a.g7 ?? 'None',
    t: templateById(p.templateId),
  }
}

export function recommendArchitecture(p: Project): { id: ArchId; reasons: string[]; warnings: string[] } {
  const c = ctx(p)
  const reasons: string[] = []
  const warnings: string[] = []
  let id: ArchId = c.t.defaultArch
  const small = c.scale === 'Under 1,000'
  const big = c.scale === 'Over 50,000'
  const solo = c.team === 'Solo'
  const large = c.team === '4 or more'
  if (small && c.t.complexity <= 1.5 && !p.flags.realtime) { id = 'monolith'; reasons.push('Small expected user base and a simple scope: a plain monolith is the cheapest and fastest to deliver.') }
  else { id = 'modular'; reasons.push(`Scope has ${c.t.modules.length} modules: a modular monolith keeps them separate without microservice overhead.`) }
  if (c.t.id === 'ai' || (p.flags.realtime && !small)) { id = 'event'; reasons.push('Background processing or real-time updates are needed (ingestion, notifications, kitchen tickets), so a queue/event layer is recommended on top of the app.') }
  if (big && large && c.t.complexity >= 2.5) { id = 'microservices'; reasons.push('Large expected scale, a team of 4+ and high complexity can justify splitting into services.') }
  else if (big) warnings.push('Over 50,000 users: start modular and plan horizontal scaling (load balancer, cache, read replicas) before microservices.')
  if ((c.t.platform === 'api' || c.t.id === 'website') && small && c.budget === 'Low') reasons.push('Serverless is a valid low-cost alternative for spiky/low traffic, see alternatives below.')
  if (solo && (id === 'microservices' || id === 'event')) warnings.push('Solo team: the operational cost of this architecture is high. Prefer a modular monolith and add a queue later.')
  if (p.flags.multiTenant) reasons.push('Multi-tenant requirement detected: tenant isolation must be designed from day one (see Security).')
  return { id, reasons, warnings }
}

export const activeArch = (p: Project): ArchId => p.archId ?? recommendArchitecture(p).id

// ---------- Stack ----------
export interface StackOption { id: string; name: string; parts: string[]; family: 'laravel-react' | 'next-prisma' | 'fastapi-react' | 'other'; platform: string[]; reason: string }
export const STACKS: StackOption[] = [
  { id: 'laravel-react', name: 'Laravel 12 + MySQL 8 + React (Vite)', parts: ['Laravel 12 API', 'MySQL 8', 'Redis (queues/cache)', 'React + TypeScript + Tailwind', 'Nginx + PHP-FPM'], family: 'laravel-react', platform: ['web', 'api', 'mobile'], reason: 'Mature batteries-included backend (auth, queues, ORM, validation), cheap hosting everywhere, and great for CRUD-heavy business apps like ERPs and SaaS.' },
  { id: 'next-prisma', name: 'Next.js + PostgreSQL + Prisma', parts: ['Next.js (App Router)', 'PostgreSQL', 'Prisma ORM', 'TypeScript end to end', 'Vercel or Docker'], family: 'next-prisma', platform: ['web'], reason: 'One TypeScript codebase for UI and API, strong SEO/rendering options. Good for marketing sites, stores and small teams that know React.' },
  { id: 'fastapi-react', name: 'FastAPI + PostgreSQL + React', parts: ['FastAPI (Python)', 'PostgreSQL (+ pgvector for AI)', 'Redis/Celery for jobs', 'React + TypeScript'], family: 'fastapi-react', platform: ['web', 'api'], reason: 'Python is the natural home for AI/data libraries; FastAPI gives typed validation and automatic API docs.' },
  { id: 'nest-react', name: 'NestJS + PostgreSQL + React', parts: ['NestJS', 'PostgreSQL', 'Redis', 'React'], family: 'other', platform: ['web', 'api'], reason: 'Structured TypeScript backend for teams that want one language and strong module conventions.' },
  { id: 'flutter', name: 'Flutter + API backend', parts: ['Flutter (Dart)', 'REST API (Laravel/FastAPI)', 'Firebase Cloud Messaging'], family: 'other', platform: ['mobile'], reason: 'One codebase for Android and iOS with consistent UI and good performance.' },
  { id: 'react-native', name: 'React Native (Expo) + API backend', parts: ['React Native + Expo', 'REST API', 'FCM/APNs'], family: 'other', platform: ['mobile'], reason: 'Best if the team already knows React; large ecosystem and fast iteration with Expo.' },
  { id: 'electron', name: 'Electron + React + SQLite', parts: ['Electron', 'React', 'SQLite', 'electron-updater'], family: 'other', platform: ['desktop'], reason: 'Web skills to desktop software with auto-update; larger install size than native.' },
  { id: 'dotnet', name: '.NET (WPF/MAUI) + SQLite', parts: ['.NET 8', 'WPF or MAUI', 'SQLite'], family: 'other', platform: ['desktop'], reason: 'Native Windows experience with strong tooling; best if the team knows C#.' },
]

export function recommendStack(p: Project): { stack: StackOption; reasons: string[] } {
  const t = templateById(p.templateId)
  const pool = STACKS.filter((s) => s.platform.includes(t.platform))
  const pick = t.id === 'ai' ? 'fastapi-react' : t.id === 'website' ? 'next-prisma' : t.platform === 'mobile' ? 'flutter' : t.platform === 'desktop' ? 'electron' : 'laravel-react'
  const stack = pool.find((s) => s.id === pick) ?? pool[0]
  const c = ctx(p)
  const reasons = [stack.reason, `Matches platform: ${t.platform}.`]
  if (c.budget === 'Low') reasons.push('Low budget: all options above can run on a single small VPS or free tiers at the start.')
  if (c.team === 'Solo') reasons.push('Solo developer: keep the number of moving parts small (one backend, one database).')
  return { stack, reasons }
}
export const activeStack = (p: Project) => STACKS.find((s) => s.id === p.stackId) ?? recommendStack(p).stack

// ---------- ERD ----------
export interface ErdField { name: string; type: string; pk?: boolean; fk?: string }
export interface ErdTable { name: string; fields: ErdField[] }
export interface ErdRel { from: string; to: string; label: string }

export function buildErd(t: Template, p?: Project): { tables: ErdTable[]; rels: ErdRel[] } {
  const tables: ErdTable[] = t.entities.map((e) => ({
    name: e.name,
    fields: e.fields.map((f) => {
      if (f === 'id') return { name: 'id', type: 'bigint', pk: true }
      if (f.includes('>')) { const [n, ref] = f.split('>'); return { name: n, type: 'bigint', fk: ref } }
      const [n, ty] = f.split(':'); return { name: n, type: ty ?? 'string' }
    }),
  }))
  if (p?.flags.multiTenant && !tables.some((x) => x.name === 'tenants')) {
    tables.forEach((tb) => { if (!tb.fields.some((f) => f.fk === 'tenants')) tb.fields.splice(1, 0, { name: 'tenant_id', type: 'bigint', fk: 'tenants' }) })
    tables.unshift({ name: 'tenants', fields: [{ name: 'id', type: 'bigint', pk: true }, { name: 'name', type: 'string' }, { name: 'created_at', type: 'datetime' }] })
  }
  const rels = tables.flatMap((tb) => tb.fields.filter((f) => f.fk).map((f) => ({ from: tb.name, to: f.fk!, label: `${tb.name}.${f.name} -> ${f.fk}.id` })))
  return { tables, rels }
}

const SQL_TYPE: Record<string, string> = { bigint: 'BIGINT UNSIGNED', string: 'VARCHAR(255)', text: 'TEXT', int: 'INT', decimal: 'DECIMAL(12,2)', bool: 'TINYINT(1)', date: 'DATE', datetime: 'DATETIME', json: 'JSON' }
export function ddl(tables: ErdTable[]): string {
  return tables.map((t) => {
    const cols = t.fields.map((f) => `  ${f.name} ${SQL_TYPE[f.type] ?? 'VARCHAR(255)'}${f.pk ? ' NOT NULL AUTO_INCREMENT' : ''}`)
    const keys = [`  PRIMARY KEY (id)`, ...t.fields.filter((f) => f.fk).map((f) => `  FOREIGN KEY (${f.name}) REFERENCES ${f.fk}(id)`)]
    return `CREATE TABLE ${t.name} (\n${[...cols, ...keys].join(',\n')}\n) ENGINE=InnoDB;`
  }).join('\n\n')
}
export const mermaidErd = (tables: ErdTable[], rels: ErdRel[]) =>
  'erDiagram\n' + rels.map((r) => `  ${r.to} ||--o{ ${r.from} : has`).join('\n') + '\n' + tables.map((t) => `  ${t.name} {\n${t.fields.map((f) => `    ${f.type} ${f.name}${f.pk ? ' PK' : f.fk ? ' FK' : ''}`).join('\n')}\n  }`).join('\n')

// ---------- API ----------
export interface Endpoint { method: 'GET' | 'POST' | 'PATCH' | 'DELETE'; path: string; summary: string; auth: boolean; entity?: string }
export function buildApi(t: Template): Endpoint[] {
  const out: Endpoint[] = [
    { method: 'POST', path: '/api/v1/auth/login', summary: 'Sign in and receive a token', auth: false },
    { method: 'POST', path: '/api/v1/auth/logout', summary: 'Invalidate the current token', auth: true },
    { method: 'GET', path: '/api/v1/me', summary: 'Current user and permissions', auth: true },
  ]
  for (const e of t.entities) {
    out.push(
      { method: 'GET', path: `/api/v1/${e.name}`, summary: `List ${e.name} (paginated, filterable)`, auth: true, entity: e.name },
      { method: 'POST', path: `/api/v1/${e.name}`, summary: `Create ${e.name}`, auth: true, entity: e.name },
      { method: 'GET', path: `/api/v1/${e.name}/{id}`, summary: `Get one ${e.name}`, auth: true, entity: e.name },
      { method: 'PATCH', path: `/api/v1/${e.name}/{id}`, summary: `Update ${e.name}`, auth: true, entity: e.name },
      { method: 'DELETE', path: `/api/v1/${e.name}/{id}`, summary: `Delete ${e.name}`, auth: true, entity: e.name },
    )
  }
  return out
}
export function openApiYaml(name: string, eps: Endpoint[]): string {
  const byPath = new Map<string, Endpoint[]>()
  eps.forEach((e) => byPath.set(e.path, [...(byPath.get(e.path) ?? []), e]))
  const body = [...byPath.entries()].map(([path, list]) => `  ${path}:\n` + list.map((e) => `    ${e.method.toLowerCase()}:\n      summary: ${e.summary}\n      security: ${e.auth ? '[{ bearerAuth: [] }]' : '[]'}\n      responses:\n        '200': { description: OK }\n        '401': { description: Unauthorized }`).join('\n')).join('\n')
  return `openapi: 3.0.3\ninfo:\n  title: ${name} API\n  version: 1.0.0\ncomponents:\n  securitySchemes:\n    bearerAuth: { type: http, scheme: bearer }\npaths:\n${body}\n`
}

// ---------- SRS ----------
export interface Section { title: string; items: string[] }
const mvpModules = (p: Project, t: Template) => [...t.modules, ...p.customFeatures.filter((f) => !t.modules.some((m) => m.toLowerCase().includes(f)))]

export function userStories(p: Project): { story: string; ac: string[] }[] {
  const t = templateById(p.templateId)
  const roles = t.roles.filter((r) => !['Admin', 'Visitor'].includes(r))
  return mvpModules(p, t).map((m, i) => {
    const role = roles[i % Math.max(1, roles.length)] ?? 'User'
    return {
      story: `As a ${role}, I want to use "${m}" so that I can complete my work without manual paperwork.`,
      ac: [
        `Given I am signed in as ${role}, when I open "${m}", then I see only the data my role is allowed to see.`,
        'Given I enter invalid data, when I submit, then I see field-level errors and nothing is saved.',
        'Given I submit valid data, when the request succeeds, then the change is saved and recorded in the audit log.',
      ],
    }
  })
}

export function buildSrs(p: Project): Section[] {
  const t = templateById(p.templateId)
  const c = ctx(p)
  const a = p.answers
  const mods = mvpModules(p, t)
  const nfr = [
    `Performance: pages respond within 2 seconds at the expected load (${c.scale} users in year 1).`,
    c.scale === 'Over 50,000' ? 'Scalability: horizontal scaling with load balancer, cache and read replicas.' : 'Scalability: single-server deployment must be upgradable to multiple servers later.',
    'Availability: target 99.5% uptime with automated daily backups and a tested restore procedure.',
    `Security: password hashing, HTTPS everywhere, role-based access, input validation${c.data !== 'None' ? `, plus protection for ${c.data.toLowerCase()} data` : ''}.`,
    'Usability: responsive layout for desktop, tablet and mobile; basic accessibility (keyboard, contrast).',
    'Maintainability: automated tests for core flows, linting and CI on every push.',
    ...(p.flags.multiTenant ? ['Tenancy: strict tenant data isolation, verified by automated tests.'] : []),
    ...(p.flags.offline ? ['Offline: critical flows continue to work without internet and sync later.'] : []),
  ]
  const scale = ['Under 1,000', '1,000 to 50,000', 'Over 50,000'].indexOf(c.scale)
  return [
    { title: '1. Introduction', items: [`Project: ${p.name}`, `Idea (client words): ${p.idea}`, `Template used: ${t.name}`, `Document status: DRAFT generated from templates and discovery answers; review every line with the client.`] },
    { title: '2. Business problem and target users', items: [a.g1 || '(Not answered yet) Business problem', a.g2 || '(Not answered yet) Target users', `Roles: ${t.roles.join(', ')}`] },
    { title: '3. Scope: MVP', items: mods },
    { title: '4. Future scope (not in MVP)', items: t.future },
    { title: '5. Functional requirements', items: mods.map((m, i) => `FR-${String(i + 1).padStart(3, '0')}: The system shall provide ${m}.`) },
    { title: '6. Non-functional requirements', items: nfr },
    { title: '7. User roles and permissions', items: t.roles.map((r, i) => `${r}: ${i === t.roles.length - 1 && r === 'Admin' ? 'full access to all modules and settings' : r === 'Admin' || r === 'Owner' ? 'full access to the modules and users in their scope' : 'access only to the modules needed for their job; cannot change other users or settings'}`) },
    { title: '8. User journeys', items: t.journeys.map((j) => `${j.role}: ${j.steps.join(' -> ')}`) },
    { title: '9. Integrations and constraints', items: [...t.integrations, `Timeline wish: ${c.timeline}`, `Budget level: ${c.budget}`, `Team: ${c.team}`, a.g8 ? `Existing systems / data: ${a.g8}` : 'Existing systems / data: not specified'] },
    { title: '10. Client answers (template questions)', items: t.questions.map((q) => `${q.text} -> ${a[q.id] || '(not answered)'}`) },
    { title: '11. Risks and dependencies', items: [...t.risks, ...(scale === 2 ? ['High load: needs load testing before launch'] : []), 'Client feedback delays can move the schedule', 'Third-party providers (payments/SMS/email) must be approved and funded by the client'] },
  ]
}
export const srsMarkdown = (p: Project, s = buildSrs(p)) => `# Software Requirements Specification: ${p.name}\n\n` + s.map((x) => `## ${x.title}\n${x.items.map((i) => `- ${i}`).join('\n')}`).join('\n\n') + '\n\n## 12. User stories and acceptance criteria\n' + userStories(p).map((u) => `### ${u.story}\n${u.ac.map((x) => `- ${x}`).join('\n')}`).join('\n\n') + '\n'

// ---------- Roadmap & cost ----------
export interface Milestone { name: string; weeks: number; deliverables: string[] }
export function buildRoadmap(p: Project): { milestones: Milestone[]; personWeeks: number; calendarWeeks: number; teamFactor: number } {
  const t = templateById(p.templateId); const c = ctx(p)
  const k = t.complexity
  const mods = mvpModules(p, t)
  const ms: Milestone[] = [
    { name: 'M0 Discovery and SRS', weeks: 1, deliverables: ['Discovery answers', 'Signed-off SRS', 'MVP scope'] },
    { name: 'M1 Design (UX, architecture, ERD)', weeks: k >= 2 ? 2 : 1, deliverables: ['Wireframes', 'Architecture (HLD/LLD)', 'ERD and API spec'] },
    { name: 'M2 Foundation', weeks: Math.round((1 + 0.5 * k) * 2) / 2, deliverables: ['Repo + CI', 'Auth and roles', 'Base layout and design system'] },
    ...mods.map((m, i) => ({ name: `M${i + 3} Slice: ${m}`, weeks: Math.max(1, Math.round(k * 2) / 2), deliverables: ['Migration + model + API', 'UI screens', 'Tests and demo to client'] })),
  ]
  const core = ms.reduce((s, m) => s + m.weeks, 0)
  ms.push({ name: 'M-QA Testing and security hardening', weeks: Math.max(1, Math.round(core * 0.15 * 2) / 2), deliverables: ['Regression tests', 'Security checklist', 'Performance check'] })
  ms.push({ name: 'M-Launch Deployment and handover', weeks: 1, deliverables: ['Production deploy (with approval)', 'Backups and monitoring', 'Client training and handover'] })
  const personWeeks = ms.reduce((s, m) => s + m.weeks, 0)
  const teamFactor = c.team === 'Solo' ? 1 : c.team === '2-3 people' ? 2 : 3
  return { milestones: ms, personWeeks, calendarWeeks: Math.ceil(personWeeks / teamFactor), teamFactor }
}

export function defaultInfra(p: Project): { label: string; monthly: number }[] {
  const arch = activeArch(p); const t = templateById(p.templateId)
  const items = [{ label: 'App server / VPS', monthly: 20 }, { label: 'Managed database', monthly: 15 }, { label: 'Backups and object storage', monthly: 5 }, { label: 'Domain + SSL (monthly share)', monthly: 2 }, { label: 'Monitoring and error tracking', monthly: 0 }]
  if (t.integrations.some((i) => /sms|email|whatsapp|push/i.test(i))) items.push({ label: 'SMS / email / push provider (usage)', monthly: 10 })
  if (arch === 'event' || p.flags.realtime) items.push({ label: 'Queue / Redis', monthly: 10 })
  if (t.id === 'ai') items.push({ label: 'LLM API usage (variable)', monthly: 50 }, { label: 'Vector store', monthly: 10 })
  if (arch === 'microservices') items.push({ label: 'Container orchestration (managed K8s)', monthly: 70 })
  if (arch === 'serverless') items.splice(0, 1, { label: 'Functions + API gateway (usage)', monthly: 5 })
  return items
}

// ---------- Security ----------
export function securityDesign(p: Project): Section[] {
  const c = ctx(p)
  const out: Section[] = [
    { title: 'Authentication and sessions', items: ['Hash passwords with argon2id/bcrypt', 'Rate-limit login and OTP endpoints', 'Short-lived tokens or HttpOnly + Secure + SameSite cookies', 'Optional 2FA for admin roles'] },
    { title: 'Authorization', items: ['Role-based access control enforced on the server (policies), never only in the UI', 'Deny by default; log denied attempts', 'Separate admin routes and audit every admin action'] },
    { title: 'Data protection', items: ['HTTPS everywhere; encrypt backups', 'Validate and sanitise all input; prepared statements/ORM only', 'Secrets in environment/secret manager, never in Git', c.data !== 'None' ? `Extra care needed for ${c.data.toLowerCase()} data: minimise stored fields, mask in logs, define retention` : 'Collect only the data you need'] },
    { title: 'Operations', items: ['Dependency updates and vulnerability scanning in CI', 'Daily backups with a tested restore', 'Centralised logs and alerts'] },
  ]
  if (p.flags.multiTenant) {
    const strat = c.data === 'Health / regulated' || c.scale === 'Over 50,000' ? 'database-per-tenant' : c.scale === 'Under 1,000' ? 'shared database with tenant_id on every table' : 'schema-per-tenant or shared database with tenant_id'
    out.push({ title: 'Tenant isolation', items: [`Recommended strategy: ${strat}`, 'Shared DB: add tenant_id to every table, apply a global query scope, add composite indexes (tenant_id, ...)', 'Resolve tenant from subdomain/token in middleware, never from a client-supplied field', 'Automated tests: a user from tenant A must get 404/403 for tenant B data', 'Per-tenant backups/export and a deletion procedure'] })
  }
  return out
}
