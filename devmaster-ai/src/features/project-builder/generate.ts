// Local, rule-based blueprint generator. NOT an AI model call.
// A real LLM would be connected later via POST /api/ai/generate-project on the planned Laravel backend.

export interface Section { title: string; items: string[] }
export interface Blueprint { name: string; sections: Section[] }

export const TEMPLATES = [
  'Create a School ERP with students, teachers, fees, attendance and exams.',
  'Build an e-commerce store with products, cart, orders, payments and reviews.',
  'Create a Khata billing app with customers, invoices, payments and reports.',
  'Build a healthcare platform with doctors, patients, appointments and prescriptions.',
]

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const singular = (s: string) => (s.endsWith('ies') ? s.slice(0, -3) + 'y' : s.endsWith('s') && !s.endsWith('ss') ? s.slice(0, -1) : s)
const snake = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')

export function extractEntities(idea: string): string[] {
  const m = idea.match(/\b(?:with|including|having|for|containing)\b(.+)$/i)
  const src = (m ? m[1] : idea).replace(/[.!?]+$/, '')
  const list = src.split(/,|\band\b|&/i).map((x) => x.trim().toLowerCase().replace(/^(a|an|the)\s+/, '')).filter((x) => x && x.split(' ').length <= 3)
  return [...new Set(list)].slice(0, 8)
}

export function extractName(idea: string): string {
  const m = idea.match(/(?:create|build|make|develop)\s+(?:an?\s+)?(.+?)(?:\s+(?:with|including|having|for)\b|[.]|$)/i)
  return cap((m ? m[1] : idea).trim().slice(0, 50)) || 'Your Project'
}

export function generate(idea: string): Blueprint {
  const name = extractName(idea)
  const ents = extractEntities(idea)
  const entities = ents.length ? ents : ['users', 'records', 'reports']
  const tables = entities.map((e) => snake(e))
  return {
    name,
    sections: [
      { title: '1. Requirements', items: [`Core goal: ${idea.trim()}`, `Manage ${entities.join(', ')} with create, read, update and delete.`, 'Role-based login with secure password storage.', 'Search, filters and pagination on every list.', 'Responsive UI for desktop and mobile.', 'Audit trail for important changes.'] },
      { title: '2. Client questions', items: ['How many users and records do you expect in year 1?', 'Which roles need access and what can each role do?', 'Do you need payments, SMS/email/WhatsApp notifications or reports/PDF exports?', 'Any existing data to import (Excel/CSV/old system)?', 'What is the budget, deadline and hosting preference?', 'Which compliance or privacy rules apply to your data?'] },
      { title: '3. Features', items: [...entities.map((e) => `${cap(e)} management (list, add, edit, archive)`), 'Dashboard with key numbers', 'Notifications and reminders', 'Reports with CSV/PDF export', 'Settings and user management'] },
      { title: '4. User roles', items: ['Super Admin - full control', 'Admin / Manager - day-to-day management', 'Staff - limited operational access', 'End user - views own data only'] },
      { title: '5. Permissions', items: [...entities.slice(0, 4).map((e) => `${cap(e)}: Admin full access, Staff create/edit, End user read own`), 'Only Super Admin can manage roles and permissions', 'Every permission is enforced on the server via policies'] },
      { title: '6. Database tables', items: ['users (id, name, email, password_hash, role_id)', 'roles (id, name)', ...tables.map((t) => `${t} (id, name, status, created_at, updated_at, + domain fields)`), 'audit_logs (id, user_id, action, entity, entity_id, created_at)'] },
      { title: '7. Architecture', items: ['Frontend: React + TypeScript SPA', 'Backend: Laravel 12 REST API (planned)', 'Database: MySQL 8, cache/queue: Redis', 'Web server: Nginx + PHP-FPM, HTTPS everywhere', 'Background jobs for emails, reports and imports'] },
      { title: '8. API endpoints', items: ['POST /api/auth/login, POST /api/auth/logout', ...entities.slice(0, 5).flatMap((e) => { const p = snake(e); return [`GET /api/${p}`, `POST /api/${p}`, `PATCH /api/${p}/{id}`, `DELETE /api/${p}/{id}`] }).slice(0, 16)] },
      { title: '9. UI pages', items: ['Login / Forgot password', 'Dashboard', ...entities.map((e) => `${cap(e)} list and ${singular(e)} detail/form`), 'Reports', 'Settings and Profile'] },
      { title: '10. Development roadmap', items: ['Week 1: requirements, wireframes, database design', 'Week 2: authentication, roles and base layout', `Weeks 3-4: ${entities.slice(0, 3).join(', ')} modules`, 'Week 5: remaining modules, reports and notifications', 'Week 6: testing, bug fixes and performance', 'Week 7: deployment, training and handover'] },
      { title: '11. Testing plan', items: ['Unit tests for business rules', 'Feature tests for every API endpoint and permission', 'Validation and error-state tests', 'E2E tests for login and the top 3 user journeys', 'UAT with the client before launch'] },
      { title: '12. Security checklist', items: ['Hash passwords (argon2/bcrypt), enforce strong passwords', 'Prepared statements / ORM only (no string-built SQL)', 'CSRF + XSS protection, output escaping', 'Rate limiting on login and OTP endpoints', 'Secrets in .env, never in Git', 'Least-privilege DB user and regular backups', 'Keep dependencies updated'] },
      { title: '13. Deployment plan', items: ['Staging environment mirroring production', 'CI pipeline: lint -> test -> build', 'Docker image or VPS with Nginx + PHP-FPM', 'Automated DB migrations with backup first', 'Monitoring, error tracking and uptime alerts', 'Rollback plan for every release'] },
    ],
  }
}

export const toMarkdown = (b: Blueprint) =>
  `# ${b.name} - Project Blueprint (local demo output)\n\n` + b.sections.map((s) => `## ${s.title}\n${s.items.map((i) => `- ${i}`).join('\n')}`).join('\n\n')
