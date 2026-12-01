// Tiny in-browser SQL engine for teaching. Fictional data only; never touches a real database.
// Supports: SELECT (columns, aliases, COUNT(*), INNER/LEFT JOIN, WHERE with AND, ORDER BY, LIMIT), INSERT, UPDATE.

export type Val = string | number | null
export type Row = Record<string, Val>
export interface Col { name: string; type: string; pk?: boolean; fk?: string }
export interface Table { columns: Col[]; rows: Row[] }
export type DB = Record<string, Table>

export interface QueryResult { columns: string[]; rows: Val[][]; message: string; explain: string[]; db?: DB; error?: string }

export const initialDB = (): DB => ({
  classes: {
    columns: [{ name: 'id', type: 'INT', pk: true }, { name: 'name', type: 'VARCHAR' }, { name: 'teacher', type: 'VARCHAR' }],
    rows: [{ id: 1, name: '10-A', teacher: 'Mrs. Sharma' }, { id: 2, name: '10-B', teacher: 'Mr. Khan' }, { id: 3, name: '9-A', teacher: 'Ms. Iyer' }],
  },
  students: {
    columns: [{ name: 'id', type: 'INT', pk: true }, { name: 'name', type: 'VARCHAR' }, { name: 'class_id', type: 'INT', fk: 'classes.id' }, { name: 'email', type: 'VARCHAR' }],
    rows: [
      { id: 1, name: 'Asha Verma', class_id: 1, email: 'asha@example.test' },
      { id: 2, name: 'Rohan Das', class_id: 1, email: 'rohan@example.test' },
      { id: 3, name: 'Meera Nair', class_id: 2, email: 'meera@example.test' },
      { id: 4, name: 'Imran Ali', class_id: 3, email: 'imran@example.test' },
    ],
  },
  fees: {
    columns: [{ name: 'id', type: 'INT', pk: true }, { name: 'student_id', type: 'INT', fk: 'students.id' }, { name: 'amount', type: 'DECIMAL' }, { name: 'status', type: 'VARCHAR' }],
    rows: [
      { id: 1, student_id: 1, amount: 5000, status: 'paid' },
      { id: 2, student_id: 2, amount: 5000, status: 'pending' },
      { id: 3, student_id: 3, amount: 4500, status: 'paid' },
      { id: 4, student_id: 4, amount: 4500, status: 'pending' },
    ],
  },
})

export const EXAMPLES: { label: string; sql: string }[] = [
  { label: 'SELECT', sql: 'SELECT id, name, email FROM students ORDER BY name LIMIT 3;' },
  { label: 'WHERE', sql: "SELECT * FROM fees WHERE status = 'pending' AND amount >= 4500;" },
  { label: 'JOIN', sql: 'SELECT s.name, c.name AS class, c.teacher\nFROM students s\nJOIN classes c ON c.id = s.class_id\nORDER BY s.name;' },
  { label: 'JOIN x2', sql: "SELECT s.name, f.amount, f.status\nFROM students s\nJOIN fees f ON f.student_id = s.id\nWHERE f.status = 'pending';" },
  { label: 'COUNT', sql: "SELECT COUNT(*) FROM fees WHERE status = 'paid';" },
  { label: 'INSERT', sql: "INSERT INTO students (id, name, class_id, email) VALUES (5, 'Kabir Singh', 2, 'kabir@example.test');" },
  { label: 'UPDATE', sql: "UPDATE fees SET status = 'paid' WHERE id = 2;" },
  { label: 'FK error', sql: "INSERT INTO students (id, name, class_id, email) VALUES (9, 'Ghost', 99, 'g@example.test');" },
]

const fail = (error: string): QueryResult => ({ columns: [], rows: [], message: error, explain: [], error })

function parseLiteral(raw: string): Val {
  const t = raw.trim()
  if (/^null$/i.test(t)) return null
  const m = t.match(/^'(.*)'$/s) ?? t.match(/^"(.*)"$/s)
  if (m) return m[1]
  if (t !== '' && !isNaN(Number(t))) return Number(t)
  throw new Error(`Cannot understand value: ${t}`)
}

function splitTop(s: string): string[] {
  const out: string[] = []
  let cur = '', q = ''
  for (const ch of s) {
    if (q) { cur += ch; if (ch === q) q = '' } else if (ch === "'" || ch === '"') { q = ch; cur += ch } else if (ch === ',') { out.push(cur); cur = '' } else cur += ch
  }
  out.push(cur)
  return out.map((x) => x.trim())
}

type Cond = (r: Row) => boolean
function parseWhere(text: string | undefined, resolve: (r: Row, ref: string) => Val): { fn: Cond; desc: string[] } {
  if (!text) return { fn: () => true, desc: [] }
  const parts = text.split(/\s+and\s+/i)
  const conds = parts.map((p) => {
    const m = p.trim().match(/^([\w.]+)\s*(=|!=|<>|>=|<=|>|<|like)\s*(.+)$/is)
    if (!m) throw new Error(`Unsupported WHERE condition: ${p.trim()} (use col = value, joined with AND)`)
    const [, col, op, rawVal] = m
    const val = parseLiteral(rawVal)
    return { col, op: op.toLowerCase(), val }
  })
  const fn: Cond = (r) => conds.every(({ col, op, val }) => {
    const v = resolve(r, col)
    switch (op) {
      case '=': return v === val
      case '!=': case '<>': return v !== val
      case '>': return v !== null && val !== null && v > val
      case '<': return v !== null && val !== null && v < val
      case '>=': return v !== null && val !== null && v >= val
      case '<=': return v !== null && val !== null && v <= val
      default: {
        const re = new RegExp('^' + String(val).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i')
        return re.test(String(v ?? ''))
      }
    }
  })
  return { fn, desc: conds.map((c) => `${c.col} ${c.op.toUpperCase()} ${JSON.stringify(c.val)}`) }
}

function runSelect(sql: string, db: DB): QueryResult {
  let rest = sql
  let limit: number | undefined
  const lm = rest.match(/\blimit\s+(\d+)\s*$/i)
  if (lm) { limit = Number(lm[1]); rest = rest.slice(0, lm.index) }
  let order: { col: string; desc: boolean } | undefined
  const om = rest.match(/\border\s+by\s+([\w.]+)(?:\s+(asc|desc))?\s*$/i)
  if (om) { order = { col: om[1], desc: /desc/i.test(om[2] ?? '') }; rest = rest.slice(0, om.index) }
  let whereText: string | undefined
  const wm = rest.match(/\bwhere\s+(.+)$/is)
  if (wm) { whereText = wm[1].trim(); rest = rest.slice(0, wm.index) }

  const sm = rest.match(/^select\s+(.+?)\s+from\s+(.+)$/is)
  if (!sm) return fail('Could not parse SELECT. Expected: SELECT columns FROM table [JOIN ...] [WHERE ...] [ORDER BY ...] [LIMIT n]')
  const selectList = sm[1].trim()
  const fromPart = sm[2].trim()

  const base = fromPart.match(/^(\w+)(?:\s+(?:as\s+)?(?!(?:inner|left|join)\b)(\w+))?/i)
  if (!base) return fail('Could not read the FROM table.')
  const baseName = base[1].toLowerCase()
  const baseAlias = (base[2] ?? baseName).toLowerCase()
  if (!db[baseName]) return fail(`Table '${baseName}' does not exist. Available: ${Object.keys(db).join(', ')}`)

  const aliasToTable: Record<string, string> = { [baseAlias]: baseName }
  let rows: Row[] = db[baseName].rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [`${baseAlias}.${k}`, v])))
  const explain = [`Start with every row of ${baseName}${baseAlias !== baseName ? ` (alias ${baseAlias})` : ''}: ${rows.length} rows.`]

  const joinRe = /\b(inner\s+|left\s+)?join\s+(\w+)(?:\s+(?:as\s+)?(?!on\b)(\w+))?\s+on\s+([\w.]+)\s*=\s*([\w.]+)/gi
  let jm: RegExpExecArray | null
  while ((jm = joinRe.exec(fromPart))) {
    const isLeft = /left/i.test(jm[1] ?? '')
    const tName = jm[2].toLowerCase(), tAlias = (jm[3] ?? tName).toLowerCase()
    if (!db[tName]) return fail(`Table '${tName}' does not exist.`)
    aliasToTable[tAlias] = tName
    const [l, r] = [jm[4].toLowerCase(), jm[5].toLowerCase()]
    const newSide = l.startsWith(tAlias + '.') ? l : r
    const oldSide = newSide === l ? r : l
    const next: Row[] = []
    for (const row of rows) {
      const matches = db[tName].rows.filter((tr) => tr[newSide.split('.')[1]] === row[oldSide])
      if (matches.length === 0 && isLeft) next.push({ ...row })
      for (const tr of matches) next.push({ ...row, ...Object.fromEntries(Object.entries(tr).map(([k, v]) => [`${tAlias}.${k}`, v])) })
    }
    rows = next
    explain.push(`${isLeft ? 'LEFT' : 'INNER'} JOIN ${tName} ON ${oldSide} = ${newSide}: matching rows are combined -> ${rows.length} rows.`)
  }

  const resolve = (r: Row, ref: string): Val => {
    const key = ref.toLowerCase()
    if (key.includes('.')) { if (!(key in r) && !(key.split('.')[0] in aliasToTable)) throw new Error(`Unknown table alias in ${ref}`); return r[key] ?? null }
    const hit = Object.keys(r).find((k) => k.endsWith('.' + key))
    if (!hit) { const known = Object.values(aliasToTable).some((t) => db[t].columns.some((c) => c.name === key)); if (!known) throw new Error(`Unknown column: ${ref}`); return null }
    return r[hit]
  }

  try {
    const w = parseWhere(whereText, resolve)
    if (whereText) { rows = rows.filter(w.fn); explain.push(`WHERE keeps rows where ${w.desc.join(' AND ')} -> ${rows.length} rows.`) }
    if (order) {
      const { col, desc } = order
      rows = [...rows].sort((a, b) => { const x = resolve(a, col), y = resolve(b, col); return (x === y ? 0 : (x ?? '') > (y ?? '') ? 1 : -1) * (desc ? -1 : 1) })
      explain.push(`ORDER BY ${col} ${desc ? 'DESC' : 'ASC'} sorts the rows.`)
    }
    if (limit !== undefined) { rows = rows.slice(0, limit); explain.push(`LIMIT ${limit} keeps only the first ${limit} rows.`) }

    if (/^count\(\s*\*\s*\)(\s+as\s+\w+)?$/i.test(selectList)) {
      explain.push('COUNT(*) collapses the remaining rows into a single number.')
      return { columns: ['COUNT(*)'], rows: [[rows.length]], message: '1 row returned', explain }
    }
    const cols: { label: string; ref: string }[] = []
    for (const item of splitTop(selectList)) {
      if (item === '*') {
        for (const a of Object.keys(aliasToTable)) db[aliasToTable[a]].columns.forEach((c) => cols.push({ label: c.name, ref: `${a}.${c.name}` }))
      } else if (/^\w+\.\*$/.test(item)) {
        const a = item.split('.')[0].toLowerCase()
        if (!aliasToTable[a]) return fail(`Unknown table alias: ${a}`)
        db[aliasToTable[a]].columns.forEach((c) => cols.push({ label: c.name, ref: `${a}.${c.name}` }))
      } else {
        const am = item.match(/^([\w.]+)(?:\s+as\s+(\w+))?$/i)
        if (!am) return fail(`Unsupported select item: ${item} (only columns, *, aliases and COUNT(*) are supported)`)
        resolve(rows[0] ?? {}, am[1])
        cols.push({ label: am[2] ?? am[1].split('.').pop()!, ref: am[1] })
      }
    }
    explain.push(`SELECT picks the columns: ${cols.map((c) => c.label).join(', ')}.`)
    const out = rows.map((r) => cols.map((c) => resolve(r, c.ref)))
    return { columns: cols.map((c) => c.label), rows: out, message: `${out.length} row${out.length === 1 ? '' : 's'} returned`, explain }
  } catch (e) {
    return fail((e as Error).message)
  }
}

function runInsert(sql: string, db: DB): QueryResult {
  const m = sql.match(/^insert\s+into\s+(\w+)\s*\(([^)]+)\)\s*values\s*\((.+)\)$/is)
  if (!m) return fail("Could not parse INSERT. Expected: INSERT INTO table (col, ...) VALUES (val, ...)")
  const t = m[1].toLowerCase()
  if (!db[t]) return fail(`Table '${t}' does not exist.`)
  try {
    const cols = m[2].split(',').map((c) => c.trim().toLowerCase())
    const vals = splitTop(m[3]).map(parseLiteral)
    if (cols.length !== vals.length) return fail('Column count does not match value count.')
    const row: Row = Object.fromEntries(db[t].columns.map((c) => [c.name, null]))
    cols.forEach((c, i) => { if (!db[t].columns.some((x) => x.name === c)) throw new Error(`Unknown column '${c}'`); row[c] = vals[i] })
    for (const c of db[t].columns) {
      if (c.pk && db[t].rows.some((r) => r[c.name] === row[c.name])) return fail(`Duplicate entry '${row[c.name]}' for PRIMARY KEY (${c.name}). Primary keys must be unique.`)
      if (c.fk) { const [ft, fc] = c.fk.split('.'); if (!db[ft].rows.some((r) => r[fc] === row[c.name])) return fail(`FOREIGN KEY failed: ${c.name}=${row[c.name]} does not exist in ${c.fk}.`) }
    }
    const next: DB = { ...db, [t]: { ...db[t], rows: [...db[t].rows, row] } }
    return { columns: [], rows: [], message: '1 row inserted', db: next, explain: [`INSERT adds a new row to ${t}.`, 'The engine checked the PRIMARY KEY is unique and every FOREIGN KEY points to an existing row.'] }
  } catch (e) { return fail((e as Error).message) }
}

function runUpdate(sql: string, db: DB): QueryResult {
  const m = sql.match(/^update\s+(\w+)\s+set\s+(.+?)(?:\s+where\s+(.+))?$/is)
  if (!m) return fail('Could not parse UPDATE. Expected: UPDATE table SET col = value [, ...] WHERE condition')
  const t = m[1].toLowerCase()
  if (!db[t]) return fail(`Table '${t}' does not exist.`)
  try {
    const sets = splitTop(m[2]).map((s) => { const p = s.match(/^(\w+)\s*=\s*(.+)$/s); if (!p) throw new Error(`Bad assignment: ${s}`); return { col: p[1].toLowerCase(), val: parseLiteral(p[2]) } })
    sets.forEach((s) => { if (!db[t].columns.some((c) => c.name === s.col)) throw new Error(`Unknown column '${s.col}'`) })
    const w = parseWhere(m[3], (r, ref) => r[ref.toLowerCase().split('.').pop()!] ?? null)
    let n = 0
    const rows = db[t].rows.map((r) => { if (!w.fn(r)) return r; n++; const c = { ...r }; sets.forEach((s) => { c[s.col] = s.val }); return c })
    return { columns: [], rows: [], message: `${n} row${n === 1 ? '' : 's'} updated`, db: { ...db, [t]: { ...db[t], rows } },
      explain: [`UPDATE changes ${sets.map((s) => s.col).join(', ')} in ${t}.`, m[3] ? `Only rows where ${w.desc.join(' AND ')} were changed.` : 'There was no WHERE clause, so EVERY row was changed - always double-check this in real databases!'] }
  } catch (e) { return fail((e as Error).message) }
}

export function runSQL(raw: string, db: DB): QueryResult {
  const sql = raw.replace(/--.*$/gm, '').trim().replace(/;+\s*$/, '').trim()
  if (!sql) return fail('Write a query first.')
  if (sql.includes(';')) return fail('Run one statement at a time.')
  const kind = sql.split(/\s+/)[0].toLowerCase()
  if (kind === 'select') return runSelect(sql, db)
  if (kind === 'insert') return runInsert(sql, db)
  if (kind === 'update') return runUpdate(sql, db)
  return fail(`${kind.toUpperCase()} is not supported in this demo engine. Supported: SELECT, INSERT, UPDATE.`)
}
