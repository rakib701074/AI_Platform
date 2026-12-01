import type { Difficulty } from '../types'

export interface Project { id: string; name: string; desc: string; stack: string[]; modules: string[]; difficulty: Difficulty; roadmap: string[] }

const pr = (id: string, name: string, desc: string, stack: string[], modules: string[], difficulty: Difficulty, roadmap: string[]): Project =>
  ({ id, name, desc, stack, modules, difficulty, roadmap })

export const PROJECTS: Project[] = [
  pr('auth', 'Authentication System', 'Secure signup, login, OTP, password reset and role-based access.', ['Laravel', 'MySQL', 'Redis', 'React'],
    ['Registration', 'Login & sessions', 'OTP verification', 'Password reset', 'RBAC', 'Audit log'], 'Intermediate',
    ['Design users/roles schema', 'Build register + login', 'Add OTP & rate limiting', 'Add RBAC policies', 'Write auth tests', 'Deploy with HTTPS']),
  pr('ecom', 'E-Commerce Platform', 'Catalogue, cart, checkout, payments and order tracking.', ['Next.js', 'Laravel API', 'MySQL', 'Stripe-style gateway'],
    ['Catalogue', 'Cart', 'Checkout', 'Payments', 'Orders', 'Admin panel'], 'Advanced',
    ['Product & category models', 'Cart + pricing rules', 'Checkout flow', 'Payment webhooks', 'Order emails', 'Performance & SEO']),
  pr('erp', 'School ERP', 'Students, teachers, fees, attendance and exams in one system.', ['Laravel', 'MySQL', 'Blade/React', 'Queue'],
    ['Students', 'Teachers', 'Fees', 'Attendance', 'Exams', 'Report cards'], 'Advanced',
    ['Requirements & roles', 'Core schema', 'Student & class CRUD', 'Fees & receipts', 'Attendance & exams', 'Reports & PDFs']),
  pr('health', 'Healthcare Appointment Platform', 'Doctors, patients, slots, bookings and reminders.', ['React', 'Node.js', 'PostgreSQL'],
    ['Doctor profiles', 'Slot booking', 'Reminders', 'Prescriptions', 'Patient history'], 'Intermediate',
    ['Slot model', 'Booking API', 'Calendar UI', 'Reminder jobs', 'Privacy & audit', 'Deployment']),
  pr('khata', 'Khata & Billing Application', 'Customer ledger, invoices, GST bills and payment reminders.', ['PHP', 'MySQL', 'JavaScript'],
    ['Customers', 'Ledger', 'Invoices', 'Payments', 'Reports', 'WhatsApp reminders (future)'], 'Intermediate',
    ['Ledger schema', 'Invoice builder', 'Payment entries', 'Outstanding report', 'PDF export', 'Backups']),
  pr('saas', 'SaaS Management Platform', 'Multi-tenant subscriptions, billing, teams and dashboards.', ['Laravel', 'MySQL', 'Redis', 'Docker'],
    ['Tenants', 'Plans & billing', 'Teams & roles', 'Usage metrics', 'Admin console'], 'Advanced',
    ['Tenancy strategy', 'Subscription model', 'Team invites', 'Billing webhooks', 'Metrics dashboard', 'Scale & monitor']),
  pr('market', 'Marketplace', 'Buyers, sellers, listings, chat and commissions.', ['Next.js', 'Laravel', 'MySQL', 'Search'],
    ['Seller onboarding', 'Listings', 'Search', 'Chat', 'Payouts', 'Disputes'], 'Advanced',
    ['Seller & listing models', 'Search & filters', 'Order flow', 'Commission engine', 'Messaging', 'Moderation tools']),
  pr('ai', 'AI-Powered Application', 'A document Q&A assistant with RAG and an agent workflow.', ['React', 'FastAPI', 'Vector DB', 'LLM API'],
    ['Document upload', 'Embeddings', 'Retrieval', 'Chat UI', 'Evaluation'], 'Advanced',
    ['Ingestion pipeline', 'Chunking & embeddings', 'Retriever', 'Chat interface', 'Guardrails & evals', 'Cost monitoring']),
]
