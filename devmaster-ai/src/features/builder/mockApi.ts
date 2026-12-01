// In-browser MOCK API used by the API tester. No network, no server, fictional rows only.
import type { ErdTable } from './generate'

export type MockDb = Record<string, Record<string, unknown>[]>

export function seedMockDb(tables: ErdTable[]): MockDb {
  const db: MockDb = {}
  for (const t of tables) {
    db[t.name] = [1, 2].map((id) => Object.fromEntries(t.fields.map((f) => [f.name, f.pk ? id : f.fk ? 1 : f.type === 'int' || f.type === 'decimal' ? id * 10 : f.type === 'bool' ? id === 1 : f.type === 'date' || f.type === 'datetime' ? '2025-01-0' + id : `${t.name} sample ${id}`])))
  }
  return db
}

export interface MockRes { status: number; body: unknown }

export function handleMock(db: MockDb, method: string, path: string, rawBody: string, token: string | null): { res: MockRes; db: MockDb } {
  const m = path.match(/^\/api\/v1\/([a-z_]+)(?:\/(\d+))?$/)
  const noChange = (status: number, body: unknown) => ({ res: { status, body }, db })
  if (path === '/api/v1/auth/login' && method === 'POST') return noChange(200, { token: 'demo-token-not-a-real-credential' })
  if (path === '/api/v1/auth/logout') return token ? noChange(204, null) : noChange(401, { message: 'Unauthenticated.' })
  if (path === '/api/v1/me') return token ? noChange(200, { id: 1, name: 'Demo User', role: 'Admin' }) : noChange(401, { message: 'Unauthenticated.' })
  if (!m) return noChange(404, { message: 'Route not found' })
  if (!token) return noChange(401, { message: 'Unauthenticated.' })
  const [, table, idStr] = m
  const rows = db[table]
  if (!rows) return noChange(404, { message: `Unknown resource "${table}"` })
  const id = idStr ? Number(idStr) : null
  let body: Record<string, unknown> = {}
  if (method === 'POST' || method === 'PATCH') {
    try { const parsed = rawBody.trim() ? JSON.parse(rawBody) : {}; if (typeof parsed !== 'object' || Array.isArray(parsed) || parsed === null) throw new Error('not an object'); body = parsed }
    catch { return noChange(422, { message: 'Body must be a valid JSON object.' }) }
  }
  if (method === 'GET' && id === null) return noChange(200, { data: rows, total: rows.length, page: 1 })
  if (method === 'GET') { const r = rows.find((x) => x.id === id); return r ? noChange(200, r) : noChange(404, { message: 'Not found' }) }
  if (method === 'POST' && id === null) {
    if (Object.keys(body).length === 0) return noChange(422, { message: 'The given data was invalid.', errors: { body: ['Provide at least one field.'] } })
    const row = { ...body, id: Math.max(0, ...rows.map((x) => Number(x.id))) + 1 }
    return { res: { status: 201, body: row }, db: { ...db, [table]: [...rows, row] } }
  }
  if (method === 'PATCH' && id !== null) {
    const i = rows.findIndex((x) => x.id === id)
    if (i < 0) return noChange(404, { message: 'Not found' })
    const row = { ...rows[i], ...body, id }
    return { res: { status: 200, body: row }, db: { ...db, [table]: rows.map((x, j) => (j === i ? row : x)) } }
  }
  if (method === 'DELETE' && id !== null) {
    if (!rows.some((x) => x.id === id)) return noChange(404, { message: 'Not found' })
    return { res: { status: 204, body: null }, db: { ...db, [table]: rows.filter((x) => x.id !== id) } }
  }
  return noChange(405, { message: 'Method not allowed' })
}
