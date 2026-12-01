import { describe, expect, it } from 'vitest'
import { analyzeIdea, extractFeatures } from '../features/builder/analyze'
import { TEMPLATES } from '../features/builder/templates'
import { activeArch, buildApi, buildErd, buildRoadmap, buildSrs, ddl, recommendArchitecture, srsMarkdown, userStories } from '../features/builder/generate'
import { fileTree, generated, slices } from '../features/builder/codegen'
import { handleMock, seedMockDb } from '../features/builder/mockApi'
import { STAGES } from '../features/builder/stages'
import { SIM, ROLES } from '../features/builder/simulator'
import type { Project } from '../features/builder/types'

const mk = (idea: string, templateId?: string, answers: Record<string, string> = {}): Project => {
  const a = analyzeIdea(idea)
  return { id: 'p', name: 'Test', idea, templateId: templateId ?? a.templateId, createdAt: 0, answers, customFeatures: a.features, flags: a.flags, archId: null, stackId: null, weeklyRate: 500, currency: 'USD', infra: null, stageChecks: {}, taskStatus: {}, sliceChecks: {}, issues: [], files: {}, notes: '' }
}
const HINGLISH = 'Mujhe restaurant management SaaS banana hai jisme billing, inventory, online ordering aur multiple branches hon.'

describe('idea analysis (Hinglish and English)', () => {
  it('understands the restaurant SaaS example from the brief', () => {
    const a = analyzeIdea(HINGLISH)
    expect(a.templateId).toBe('restaurant')
    expect(a.features).toEqual(expect.arrayContaining(['billing', 'inventory', 'online ordering', 'multiple branches']))
    expect(a.flags.multiTenant).toBe(true)
    expect(a.flags.payments).toBe(true)
    expect(a.evidence.multiTenant.length).toBeGreaterThan(0)
  })
  it('understands an English school ERP idea', () => {
    const idea = 'Create a School ERP with students, teachers, fees, attendance and exams.'
    expect(analyzeIdea(idea).templateId).toBe('school')
    expect(extractFeatures(idea)).toHaveLength(5)
  })
  it('reports low confidence instead of pretending when nothing matches', () => {
    expect(analyzeIdea('asdf qwer').confidence).toBe('low')
  })
  it('has all 12 requested templates', () => {
    expect(TEMPLATES).toHaveLength(12)
  })
})

describe('architecture recommendation rules', () => {
  it('small simple project => monolith; bigger scope => modular monolith', () => {
    expect(recommendArchitecture(mk('company website', 'website', { g3: 'Under 1,000', g6: 'Solo' })).id).toBe('monolith')
    expect(recommendArchitecture(mk('school erp', 'school', { g3: '1,000 to 50,000' })).id).toBe('modular')
  })
  it('microservices only for large scale + big team + high complexity', () => {
    expect(recommendArchitecture(mk('enterprise', 'enterprise', { g3: 'Over 50,000', g6: '4 or more' })).id).toBe('microservices')
    const solo = recommendArchitecture(mk('enterprise', 'enterprise', { g3: 'Over 50,000', g6: 'Solo' }))
    expect(solo.id).not.toBe('microservices')
    expect(solo.warnings.length).toBeGreaterThan(0)
  })
  it('AI project uses an event-driven layer, and user override wins', () => {
    const p = mk('document chatbot', 'ai')
    expect(recommendArchitecture(p).id).toBe('event')
    expect(activeArch({ ...p, archId: 'serverless' })).toBe('serverless')
  })
})

describe('generators', () => {
  const p = mk(HINGLISH, undefined, { g1: 'Billing is slow', g3: '1,000 to 50,000', g6: '2-3 people' })
  it('ERD has foreign keys, tenant_id for multi-tenant and valid DDL', () => {
    const { tables, rels } = buildErd(TEMPLATES.find((t) => t.id === 'restaurant')!, p)
    expect(tables[0].name).toBe('tenants')
    expect(tables.every((t) => t.name === 'tenants' || t.fields.some((f) => f.fk === 'tenants'))).toBe(true)
    expect(rels.length).toBeGreaterThan(tables.length)
    const sql = ddl(tables)
    expect(sql).toContain('FOREIGN KEY (branch_id) REFERENCES branches(id)')
    expect(sql).toContain('CREATE TABLE orders')
  })
  it('API spec covers CRUD for every table plus auth', () => {
    const t = TEMPLATES.find((x) => x.id === 'school')!
    const eps = buildApi(t)
    expect(eps.length).toBe(3 + t.entities.length * 5)
    expect(eps.some((e) => e.path === '/api/v1/auth/login' && !e.auth)).toBe(true)
  })
  it('SRS has numbered requirements, NFRs, answers and stories with acceptance criteria', () => {
    const s = buildSrs(p)
    const md = srsMarkdown(p, s)
    expect(s.find((x) => x.title.includes('Functional'))!.items[0]).toMatch(/^FR-001/)
    expect(md).toContain('Billing is slow')
    expect(md).toContain('Tenancy')
    userStories(p).forEach((u) => {
      expect(u.ac.length).toBeGreaterThanOrEqual(3)
      expect(u.ac[0]).toMatch(/Given .* when .* then/i)
    })
  })
  it('roadmap totals are equal but calendar weeks shrink with a bigger team', () => {
    const solo = buildRoadmap({ ...p, answers: { g6: 'Solo' } })
    const team = buildRoadmap({ ...p, answers: { g6: '4 or more' } })
    expect(solo.personWeeks).toBe(team.personWeeks)
    expect(solo.calendarWeeks).toBeGreaterThan(team.calendarWeeks)
  })
  it('every template generates consistent tables and slices', () => {
    TEMPLATES.forEach((t) => {
      const pr = mk(t.name, t.id)
      const { tables } = buildErd(t, pr)
      expect(tables.length).toBeGreaterThan(2)
      const extra = pr.customFeatures.filter((f) => !t.modules.some((m) => m.toLowerCase().includes(f))).length
      expect(slices(pr).length).toBe(1 + t.modules.length + extra)
    })
  })
})

describe('code generation (template text only)', () => {
  const p = mk('create an e-commerce store', 'ecommerce')
  it('Laravel + React stack produces migrations, models, controllers, routes and pages', () => {
    const tree = fileTree(p)
    expect(tree.some((f) => f.includes('create_products_table.php'))).toBe(true)
    const mig = generated(p, tree.find((f) => f.includes('create_order_items_table'))!)
    expect(mig).toContain("foreignId('order_id')->constrained('orders')")
    expect(generated(p, 'backend/routes/api.php')).toContain("Route::apiResource('products'")
    expect(generated(p, tree.find((f) => f.endsWith('ProductController.php'))!)).toContain('validate')
  })
  it('Next.js + Prisma stack produces a schema with relations', () => {
    const pn = { ...p, stackId: 'next-prisma' }
    expect(generated(pn, 'prisma/schema.prisma')).toContain('@relation(fields: [category_id], references: [id])')
  })
})

describe('mock API tester', () => {
  const t = TEMPLATES.find((x) => x.id === 'school')!
  const db0 = seedMockDb(buildErd(t).tables)
  it('requires a token, validates JSON, creates and deletes records', () => {
    expect(handleMock(db0, 'GET', '/api/v1/students', '', null).res.status).toBe(401)
    expect(handleMock(db0, 'POST', '/api/v1/students', 'not json', 'tok').res.status).toBe(422)
    const created = handleMock(db0, 'POST', '/api/v1/students', '{"name":"Asha"}', 'tok')
    expect(created.res.status).toBe(201)
    expect(created.db.students).toHaveLength(3)
    const del = handleMock(created.db, 'DELETE', '/api/v1/students/3', '', 'tok')
    expect(del.res.status).toBe(204)
    expect(del.db.students).toHaveLength(2)
    expect(handleMock(db0, 'GET', '/api/v1/students/99', '', 'tok').res.status).toBe(404)
    expect(handleMock(db0, 'GET', '/api/v1/nothing', '', 'tok').res.status).toBe(404)
  })
})

describe('lifecycle and simulator content', () => {
  it('has all 17 stages in the required order with the required fields', () => {
    expect(STAGES.map((s) => s.title)).toEqual(['Idea', 'Client Discovery', 'Requirements / SRS', 'Scope / MVP', 'UI/UX', 'Architecture', 'Database / ERD', 'API Design', 'Frontend', 'Backend', 'Integrations', 'Testing / QA', 'Security Audit', 'Deployment', 'Client Handover', 'Monitoring', 'Maintenance'])
    STAGES.forEach((s) => {
      for (const k of ['what', 'why', 'example', 'result', 'input', 'output'] as const) expect(s[k].length).toBeGreaterThan(2)
      expect(s.how.length).toBeGreaterThan(0)
      expect(s.checklist.length).toBeGreaterThan(2)
      expect(s.mistakes.length).toBeGreaterThan(0)
      expect(s.related.length).toBeGreaterThan(0)
    })
    expect(STAGES.find((s) => s.id === 'deploy')!.checklist.join(' ')).toMatch(/approval/i)
  })
  it('simulator covers the 7 roles and every turn offers a best (2-point) answer', () => {
    expect(ROLES).toHaveLength(7)
    ROLES.forEach((r) => SIM[r].forEach((sc) => sc.turns.forEach((t) => {
      expect(t.choices.length).toBe(3)
      expect(t.choices.some((c) => c.score === 2)).toBe(true)
    })))
    expect(SIM.Client.length).toBeGreaterThanOrEqual(4)
  })
})
