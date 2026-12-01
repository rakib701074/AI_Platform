// Project interview kit: generated from the existing Real-World Projects + Project Builder templates.
// Everything is a TEMPLATE for a learning project. It never claims the learner built or ran anything.
import { PROJECTS, type Project as PortfolioProject } from '../../data/projects'
import { buildErd, ddl, recommendArchitecture, ARCHS, recommendStack, securityDesign, buildApi } from '../builder/generate'
import { analyzeIdea } from '../builder/analyze'
import { templateById } from '../builder/templates'
import type { Project } from '../builder/types'

// Which builder template matches which portfolio project
const MAP: Record<string, string> = { auth: 'saas', ecom: 'ecommerce', erp: 'school', health: 'healthcare', khata: 'restaurant', saas: 'saas', market: 'marketplace', ai: 'ai' }

export interface Section { title: string; points: string[] }
export interface ProjectKit { project: PortfolioProject; templateName: string; sections: Section[]; script: string; erdSql: string; challenges: string[] }

function asBuilderProject(p: PortfolioProject): Project {
  const tid = MAP[p.id] ?? 'saas'
  const a = analyzeIdea(`${p.name} with ${p.modules.join(', ')}`)
  return { id: p.id, name: p.name, idea: p.desc, templateId: tid, createdAt: 0, answers: { g3: '1,000 to 50,000', g6: '2-3 people' }, customFeatures: [], flags: { ...a.flags, multiTenant: a.flags.multiTenant || tid === 'saas' }, archId: null, stackId: null, weeklyRate: 0, currency: 'USD', infra: null, stageChecks: {}, taskStatus: {}, sliceChecks: {}, issues: [], files: {}, notes: '' }
}

const PERF: Record<string, string[]> = {
  ecommerce: ['Index product search/category columns and paginate the catalogue', 'Cache product pages and cart summary in Redis', 'Queue emails and receipts so checkout stays fast'],
  school: ['Index student_id/class_id/date used by attendance and fee reports', 'Generate report cards in a queued job and cache the PDF', 'Paginate student lists and select only needed columns'],
  healthcare: ['Index (doctor_id, starts_at) to find free slots quickly', 'Lock slot rows in a transaction to prevent double booking', 'Cache doctor schedules for short periods'],
  marketplace: ['Use a search index for listings instead of LIKE queries', 'Cache seller and listing pages with a CDN', 'Process payouts asynchronously in batches'],
  saas: ['Composite indexes starting with tenant_id', 'Cache plan limits per tenant', 'Rate limit per tenant to protect shared resources'],
  restaurant: ['Index (branch_id, status) for the kitchen display', 'Keep billing transactions short and local to one branch', 'Queue notifications and printing jobs'],
  ai: ['Chunk and embed documents asynchronously', 'Cache frequent retrieval results', 'Cap tokens and monitor model cost per request'],
}

export function buildKit(id: string): ProjectKit | null {
  const p = PROJECTS.find((x) => x.id === id)
  if (!p) return null
  const bp = asBuilderProject(p)
  const t = templateById(bp.templateId)
  const arch = recommendArchitecture(bp)
  const stack = recommendStack(bp).stack
  const { tables, rels } = buildErd(t, bp)
  const eps = buildApi(t)
  const sec = securityDesign(bp)
  const perf = PERF[t.id] ?? ['Add indexes for the most common queries', 'Cache read-heavy data', 'Move slow work to a queue']
  const challenges = t.risks

  const sections: Section[] = [
    { title: 'Project architecture', points: [`Style: ${ARCHS[arch.id].name}. ${ARCHS[arch.id].summary}`, ...arch.reasons, `Typical stack for this project: ${stack.name}. Your own project may differ: describe what you actually used.`] },
    { title: 'Why this technology was selected', points: [stack.reason, `Project modules: ${p.modules.join(', ')}.`, 'Be ready to name one alternative and one reason you did not choose it.'] },
    { title: 'Database design', points: [`Core tables: ${tables.map((x) => x.name).join(', ')}.`, `Relationships: ${rels.slice(0, 5).map((r) => r.label).join('; ')}.`, 'Every foreign key points to an indexed primary key; money uses DECIMAL; timestamps on every table.'] },
    { title: 'Authentication and RBAC', points: [`Roles: ${t.roles.join(', ')}.`, 'Passwords hashed (argon2/bcrypt); tokens or HttpOnly cookies; short sessions with refresh.', 'Permissions enforced on the server with policies, not only hidden in the UI.'] },
    { title: 'API design', points: [`Resources: ${t.entities.slice(0, 4).map((e) => '/' + e.name).join(', ')}, versioned under /api/v1 (${eps.length} endpoints in the generated spec).`, 'Consistent JSON errors with correct status codes (401, 403, 404, 422).', 'Pagination on list endpoints; idempotency keys for payment-like POSTs.'] },
    { title: 'Security decisions', points: sec.flatMap((s) => s.items.slice(0, 2).map((i) => `${s.title}: ${i}`)).slice(0, 7) },
    { title: 'Performance optimization', points: perf },
    { title: 'Testing strategy', points: ['Unit tests for business rules (fees, stock, totals).', 'Feature/API tests for every endpoint including permission failures.', 'A few end-to-end tests for the main journey; CI runs them on every push.'] },
    { title: 'Deployment and troubleshooting', points: ['Staging first; production only after approval; backup before running migrations.', 'Dockerised services behind Nginx with HTTPS; environment variables for secrets.', 'When it breaks: read application and web server logs, check recent deploys and migrations, roll back, then add a test.'] },
    { title: 'Real development challenges (typical for this project type)', points: challenges.map((c) => `${c}: explain how you would detect it and what you would do.`) },
  ]

  const script = [
    `Project walkthrough script (3 minutes) - ${p.name}`,
    '',
    'IMPORTANT: only say what is true for you. Replace the bracketed parts with your own facts. If you only studied or practised this project, say "I built this as a learning project" instead of implying client or production experience.',
    '',
    `1. Context (20s): "${p.name} is [a learning project / a project I built for ...] that ${p.desc.toLowerCase()} The main users are ${t.roles.slice(0, 3).join(', ')}."`,
    `2. Architecture (30s): "I used [${stack.name} / my actual stack] as a ${ARCHS[arch.id].name.toLowerCase()}. I chose it because [your real reason]."`,
    `3. Data (30s): "The core tables are ${tables.slice(0, 4).map((x) => x.name).join(', ')}, related through foreign keys such as ${rels[0]?.label ?? 'order_id -> orders.id'}."`,
    `4. Security (30s): "Roles are ${t.roles.slice(0, 3).join(', ')}. Authorization is enforced server-side with policies, passwords are hashed, and inputs are validated."`,
    `5. A hard problem (30s): "The hardest part was [your real challenge, for example: ${challenges[0] ?? 'data consistency'}]. I solved it by [what you actually did]."`,
    '6. Testing and deployment (20s): "I tested with [what you actually ran]. It is deployed [where, or: not deployed yet, only run locally]."',
    '7. Improvement (20s): "Next I would [one honest improvement, for example caching or a queue]."',
  ].join('\n')

  return { project: p, templateName: t.name, sections, script, erdSql: ddl(tables), challenges }
}
