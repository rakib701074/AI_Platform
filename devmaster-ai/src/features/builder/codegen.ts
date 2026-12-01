// Starter code, file tree, terminal commands, vertical slices and git workflow generated from the project.
// Code is TEMPLATE-generated text for the user to copy; this app never executes it on any server.
import { buildErd, activeStack, srsMarkdown, type ErdTable } from './generate'
import { templateById } from './templates'
import type { Project } from './types'

const studly = (s: string) => s.split(/[_\s-]+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('')
const singular = (s: string) => (s.endsWith('ies') ? s.slice(0, -3) + 'y' : s.endsWith('ses') ? s.slice(0, -2) : s.endsWith('s') ? s.slice(0, -1) : s)
const model = (table: string) => studly(singular(table))
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const LARAVEL: Record<string, string> = { string: 'string', text: 'text', int: 'integer', decimal: 'decimal', bool: 'boolean', date: 'date', datetime: 'dateTime', json: 'json', bigint: 'unsignedBigInteger' }
const PRISMA: Record<string, string> = { string: 'String', text: 'String', int: 'Int', decimal: 'Decimal', bool: 'Boolean', date: 'DateTime', datetime: 'DateTime', json: 'Json', bigint: 'Int' }

export function tablesOf(p: Project): ErdTable[] { return buildErd(templateById(p.templateId), p).tables }

function migration(t: ErdTable): string {
  const cols = t.fields.filter((f) => !f.pk && f.name !== 'created_at').map((f) =>
    f.fk ? `            $table->foreignId('${f.name}')->constrained('${f.fk}');`
      : f.type === 'decimal' ? `            $table->decimal('${f.name}', 12, 2);` : `            $table->${LARAVEL[f.type] ?? 'string'}('${f.name}');`)
  return `<?php\n\nuse Illuminate\\Database\\Migrations\\Migration;\nuse Illuminate\\Database\\Schema\\Blueprint;\nuse Illuminate\\Support\\Facades\\Schema;\n\nreturn new class extends Migration {\n    public function up(): void\n    {\n        Schema::create('${t.name}', function (Blueprint $table) {\n            $table->id();\n${cols.join('\n')}\n            $table->timestamps();\n        });\n    }\n\n    public function down(): void\n    {\n        Schema::dropIfExists('${t.name}');\n    }\n};\n`
}

function modelPhp(t: ErdTable): string {
  const fill = t.fields.filter((f) => !f.pk && f.name !== 'created_at').map((f) => `'${f.name}'`).join(', ')
  const rels = t.fields.filter((f) => f.fk).map((f) => `\n    public function ${singular(f.fk!)}() { return $this->belongsTo(${model(f.fk!)}::class, '${f.name}'); }`).join('')
  return `<?php\n\nnamespace App\\Models;\n\nuse Illuminate\\Database\\Eloquent\\Model;\n\nclass ${model(t.name)} extends Model\n{\n    protected $fillable = [${fill}];\n${rels}\n}\n`
}

function controllerPhp(t: ErdTable): string {
  const m = model(t.name)
  const rules = t.fields.filter((f) => !f.pk && f.name !== 'created_at').map((f) => `            '${f.name}' => '${f.fk ? 'required|exists:' + f.fk + ',id' : f.type === 'int' || f.type === 'decimal' ? 'required|numeric' : f.type === 'bool' ? 'boolean' : 'required'}',`).join('\n')
  return `<?php\n\nnamespace App\\Http\\Controllers\\Api;\n\nuse App\\Http\\Controllers\\Controller;\nuse App\\Models\\${m};\nuse Illuminate\\Http\\Request;\n\nclass ${m}Controller extends Controller\n{\n    public function index()\n    {\n        return ${m}::latest()->paginate(20);\n    }\n\n    public function store(Request $request)\n    {\n        $data = $request->validate([\n${rules}\n        ]);\n        return response()->json(${m}::create($data), 201);\n    }\n\n    public function show(${m} $${singular(t.name)})\n    {\n        return $${singular(t.name)};\n    }\n\n    public function update(Request $request, ${m} $${singular(t.name)})\n    {\n        $${singular(t.name)}->update($request->validate([\n${rules.replace(/required\|?/g, 'sometimes|')}\n        ]));\n        return $${singular(t.name)};\n    }\n\n    public function destroy(${m} $${singular(t.name)})\n    {\n        $${singular(t.name)}->delete();\n        return response()->noContent();\n    }\n}\n`
}

function reactPage(t: ErdTable): string {
  const m = model(t.name)
  const cols = t.fields.filter((f) => !f.fk && f.name !== 'created_at').slice(0, 5)
  return `import { useEffect, useState } from 'react'\nimport { api } from '../api/client'\n\ninterface ${m} { ${cols.map((c) => `${c.name}: ${c.type === 'int' || c.type === 'decimal' || c.pk ? 'number' : c.type === 'bool' ? 'boolean' : 'string'}`).join('; ')} }\n\nexport default function ${m}List() {\n  const [rows, setRows] = useState<${m}[]>([])\n  const [error, setError] = useState<string | null>(null)\n\n  useEffect(() => {\n    api<{ data: ${m}[] }>('/${t.name}').then((r) => setRows(r.data)).catch((e) => setError(String(e)))\n  }, [])\n\n  if (error) return <p role="alert">Could not load: {error}</p>\n  if (rows.length === 0) return <p>No ${t.name} yet.</p>\n  return (\n    <table>\n      <thead><tr>${cols.map((c) => `<th>${c.name}</th>`).join('')}</tr></thead>\n      <tbody>{rows.map((r) => <tr key={r.id}>${cols.map((c) => `<td>{String(r.${c.name})}</td>`).join('')}</tr>)}</tbody>\n    </table>\n  )\n}\n`
}

function prismaSchema(tables: ErdTable[]): string {
  const back = new Map<string, string[]>()
  tables.forEach((t) => t.fields.filter((f) => f.fk).forEach((f) => back.set(f.fk!, [...(back.get(f.fk!) ?? []), `  ${t.name} ${model(t.name)}[]`])))
  const models = tables.map((t) => {
    const lines = t.fields.map((f) => f.pk ? '  id Int @id @default(autoincrement())' : f.name === 'created_at' ? '  created_at DateTime @default(now())' : f.fk ? `  ${f.name} Int` : `  ${f.name} ${PRISMA[f.type] ?? 'String'}`)
    const rel = t.fields.filter((f) => f.fk).map((f) => `  ${singular(f.fk!)} ${model(f.fk!)} @relation(fields: [${f.name}], references: [id])`)
    return `model ${model(t.name)} {\n${[...lines, ...rel, ...(back.get(t.name) ?? [])].join('\n')}\n}`
  })
  return `generator client {\n  provider = "prisma-client-js"\n}\n\ndatasource db {\n  provider = "postgresql"\n  url      = env("DATABASE_URL")\n}\n\n${models.join('\n\n')}\n`
}

function nextRoute(t: ErdTable): string {
  const m = model(t.name); const c = m.charAt(0).toLowerCase() + m.slice(1)
  return `import { NextResponse } from 'next/server'\nimport { prisma } from '@/lib/prisma'\n\nexport async function GET() {\n  return NextResponse.json(await prisma.${c}.findMany({ take: 20, orderBy: { id: 'desc' } }))\n}\n\nexport async function POST(req: Request) {\n  const body = await req.json()\n  // TODO: validate body (e.g. with zod) before saving\n  return NextResponse.json(await prisma.${c}.create({ data: body }), { status: 201 })\n}\n`
}

export function fileTree(p: Project): string[] {
  const st = activeStack(p); const tables = tablesOf(p); const files: string[] = ['README.md', '.gitignore', 'docs/srs.md', 'docs/architecture.md']
  if (st.family === 'laravel-react') {
    files.push('.env.example', '.github/workflows/ci.yml', 'backend/routes/api.php')
    tables.forEach((t, i) => files.push(`backend/database/migrations/2025_01_01_${String(i + 1).padStart(6, '0')}_create_${t.name}_table.php`, `backend/app/Models/${model(t.name)}.php`, `backend/app/Http/Controllers/Api/${model(t.name)}Controller.php`, `frontend/src/pages/${model(t.name)}List.tsx`))
    files.push('frontend/src/api/client.ts')
  } else if (st.family === 'next-prisma') {
    files.push('.env.example', 'prisma/schema.prisma', 'src/lib/prisma.ts')
    tables.forEach((t) => files.push(`src/app/api/${t.name}/route.ts`))
  } else files.push('docs/stack-notes.md')
  return files
}

export function fileContent(p: Project, path: string): { code: string; lang: string; generated: boolean } {
  if (p.files[path] !== undefined) return { code: p.files[path], lang: langOf(path), generated: false }
  return { code: generated(p, path), lang: langOf(path), generated: true }
}
export const langOf = (path: string) => (path.endsWith('.php') ? 'php' : path.endsWith('.tsx') || path.endsWith('.ts') ? 'ts' : path.endsWith('.md') ? 'md' : path.endsWith('.yml') ? 'yaml' : 'text')

export function generated(p: Project, path: string): string {
  const tables = tablesOf(p); const st = activeStack(p)
  const byTable = (re: RegExp) => { const m = path.match(re); return m ? tables.find((t) => t.name === m[1]) : undefined }
  let t: ErdTable | undefined
  if ((t = byTable(/create_(.+)_table\.php$/))) return migration(t)
  if ((t = tables.find((x) => path.endsWith(`/Models/${model(x.name)}.php`)))) return modelPhp(t)
  if ((t = tables.find((x) => path.endsWith(`${model(x.name)}Controller.php`)))) return controllerPhp(t)
  if ((t = tables.find((x) => path.endsWith(`pages/${model(x.name)}List.tsx`)))) return reactPage(t)
  if ((t = tables.find((x) => path.includes(`/api/${x.name}/route.ts`)))) return nextRoute(t)
  switch (path) {
    case 'README.md': return `# ${p.name}\n\n${p.idea}\n\n## Stack\n${st.parts.map((x) => `- ${x}`).join('\n')}\n\n## Getting started\nSee docs/architecture.md and the terminal steps in the DEVMASTER workspace.\n\n> Generated starter. Review every file before using it in production.\n`
    case '.gitignore': return 'node_modules/\nvendor/\n.env\n.DS_Store\ndist/\nstorage/logs/\n'
    case '.env.example': return st.family === 'next-prisma' ? 'DATABASE_URL="postgresql://user:password@localhost:5432/app"\n' : 'APP_ENV=local\nAPP_KEY=\nDB_CONNECTION=mysql\nDB_HOST=127.0.0.1\nDB_DATABASE=app\nDB_USERNAME=app\nDB_PASSWORD=change-me\n# Never commit the real .env\n'
    case 'docs/srs.md': return srsMarkdown(p)
    case 'docs/architecture.md': return `# Architecture: ${p.name}\n\nStack: ${st.name}\n\nSee the Architecture tab for the diagrams and decisions.\n`
    case 'docs/stack-notes.md': return `# ${st.name}\n\nStarter code for this stack is not generated yet (planned). Use the file structure, ERD (Database tab) and API spec as the contract and follow the official docs for ${st.name}.\n`
    case 'backend/routes/api.php': return `<?php\n\nuse Illuminate\\Support\\Facades\\Route;\n${tables.map((x) => `use App\\Http\\Controllers\\Api\\${model(x.name)}Controller;`).join('\n')}\n\nRoute::prefix('v1')->middleware('auth:sanctum')->group(function () {\n${tables.map((x) => `    Route::apiResource('${x.name}', ${model(x.name)}Controller::class);`).join('\n')}\n});\n`
    case 'frontend/src/api/client.ts': return `const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1'\n\nexport async function api<T>(path: string, init?: RequestInit): Promise<T> {\n  const res = await fetch(BASE + path, { ...init, headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...init?.headers } })\n  if (!res.ok) throw new Error(\`HTTP \${res.status}\`)\n  return res.json() as Promise<T>\n}\n`
    case '.github/workflows/ci.yml': return `name: CI\non: [push, pull_request]\njobs:\n  backend:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: shivammathur/setup-php@v2\n        with: { php-version: '8.3' }\n      - run: cd backend && composer install --no-interaction && php artisan test\n  frontend:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: cd frontend && npm ci && npm run build && npm test --if-present\n`
    case 'prisma/schema.prisma': return prismaSchema(tables)
    case 'src/lib/prisma.ts': return `import { PrismaClient } from '@prisma/client'\n\nconst g = globalThis as unknown as { prisma?: PrismaClient }\nexport const prisma = g.prisma ?? new PrismaClient()\nif (process.env.NODE_ENV !== 'production') g.prisma = prisma\n`
  }
  return '// (no generated content for this path)'
}

// ---------- Terminal commands ----------
export interface Cmd { cmd: string; purpose: string; expected: string; destructive?: boolean }
export function commandsFor(p: Project): Cmd[] {
  const st = activeStack(p); const dir = slug(p.name) || 'project'
  const gen: Cmd[] = [{ cmd: `mkdir ${dir} && cd ${dir} && git init`, purpose: 'Create the project folder and Git repository.', expected: 'Initialized empty Git repository' }]
  if (st.family === 'laravel-react') return [...gen,
    { cmd: 'composer create-project laravel/laravel backend', purpose: 'Create the Laravel backend.', expected: 'Application key set successfully.' },
    { cmd: 'cd backend && php artisan install:api', purpose: 'Install API scaffolding (Sanctum).', expected: 'API scaffolding installed.' },
    { cmd: 'php artisan migrate', purpose: 'Run the migrations you copied from the file list.', expected: 'Running migrations ... DONE' },
    { cmd: 'php artisan serve', purpose: 'Start the API at http://127.0.0.1:8000.', expected: 'INFO  Server running on [http://127.0.0.1:8000].' },
    { cmd: 'npm create vite@latest frontend -- --template react-ts && cd frontend && npm install && npm run dev', purpose: 'Create and start the React front end.', expected: 'Local: http://localhost:5173/' },
    { cmd: 'php artisan test', purpose: 'Run backend tests.', expected: 'Tests: N passed' },
    { cmd: 'php artisan migrate:fresh --seed', purpose: 'Rebuild the database from scratch.', expected: 'Dropping all tables ... DONE', destructive: true }]
  if (st.family === 'next-prisma') return [...gen,
    { cmd: 'npx create-next-app@latest . --ts --app --src-dir', purpose: 'Create the Next.js app.', expected: 'Success! Created ...' },
    { cmd: 'npm install prisma @prisma/client && npx prisma init', purpose: 'Add Prisma and create schema.prisma.', expected: 'Your Prisma schema was created at prisma/schema.prisma' },
    { cmd: 'npx prisma migrate dev --name init', purpose: 'Create tables from the schema (local DB).', expected: 'Your database is now in sync with your schema.' },
    { cmd: 'npm run dev', purpose: 'Start the dev server at http://localhost:3000.', expected: 'Ready in ...' },
    { cmd: 'npx prisma migrate reset', purpose: 'Reset the local database (deletes all data).', expected: 'Database reset successful', destructive: true }]
  if (st.family === 'fastapi-react') return [...gen,
    { cmd: 'python -m venv .venv && .venv/Scripts/activate && pip install fastapi uvicorn sqlalchemy', purpose: 'Create a virtual environment and install FastAPI.', expected: 'Successfully installed fastapi ...' },
    { cmd: 'uvicorn app.main:app --reload', purpose: 'Run the API at http://127.0.0.1:8000 (docs at /docs).', expected: 'Uvicorn running on http://127.0.0.1:8000' }]
  return [...gen, { cmd: '# Follow the official getting-started guide for ' + st.name, purpose: 'Stack-specific commands are planned for this stack.', expected: 'n/a' }]
}

// ---------- Vertical slices ----------
export interface Slice { id: string; title: string; tasks: { id: string; title: string }[]; verify: string[]; cmds: string[] }
export function slices(p: Project): Slice[] {
  const t = templateById(p.templateId); const tables = tablesOf(p)
  const st = activeStack(p)
  const test = st.family === 'laravel-react' ? 'php artisan test' : st.family === 'next-prisma' ? 'npm test' : 'run the test suite'
  const out: Slice[] = [{
    id: 's0', title: 'Slice 0: Foundation (repo, CI, auth, roles)',
    tasks: [{ id: 's0-a', title: 'Create repo, .gitignore and CI workflow' }, { id: 's0-b', title: 'Login/logout with token or session' }, { id: 's0-c', title: `Roles: ${t.roles.join(', ')} with server-side policies` }, { id: 's0-d', title: 'Base layout and design tokens' }],
    verify: ['CI is green on a pull request', 'Unauthenticated request to a protected endpoint returns 401', 'A user without permission gets 403'], cmds: [test, 'curl -i http://localhost:8000/api/v1/me'],
  }]
  const mods = [...t.modules, ...p.customFeatures.filter((f) => !t.modules.some((m) => m.toLowerCase().includes(f)))]
  mods.forEach((m, i) => {
    const ent = tables[i % tables.length]?.name ?? 'items'
    out.push({
      id: `s${i + 1}`, title: `Slice ${i + 1}: ${m}`,
      tasks: [{ id: `s${i + 1}-a`, title: `Migration + model for ${ent}` }, { id: `s${i + 1}-b`, title: `API endpoints and validation for "${m}"` }, { id: `s${i + 1}-c`, title: 'UI screens with loading / empty / error states' }, { id: `s${i + 1}-d`, title: 'Automated tests (happy path + permission)' }],
      verify: [`Create, view, edit and delete a record in "${m}" through the UI`, 'Invalid input shows field errors and saves nothing', 'A user of another role/tenant cannot access it', 'Tests for this slice pass'], cmds: [test, `curl -i http://localhost:8000/api/v1/${ent}`],
    })
  })
  return out
}

export function gitFlow(slice: Slice): string[] {
  const b = `feature/${slug(slice.title.replace(/^Slice \d+: /, ''))}`
  return [`git switch -c ${b}`, 'git add -A', `git commit -m "feat: ${slice.title.replace(/^Slice \d+: /, '').toLowerCase()}"`, `git push -u origin ${b}`, '# open a Pull Request, wait for CI + review, then squash-merge', 'git switch main && git pull']
}

// ---------- AI assistance (prompt builder; no model is called) ----------
export function aiPrompt(p: Project, slice: Slice): string {
  const st = activeStack(p); const tables = tablesOf(p)
  return `You are helping me build "${p.name}" step by step.\n\nContext: ${p.idea}\nStack: ${st.name}\nTables: ${tables.map((t) => t.name).join(', ')}\n\nTask: implement ONLY "${slice.title}".\n${slice.tasks.map((t) => `- ${t.title}`).join('\n')}\n\nRules:\n- Show full file paths and complete code for each file.\n- Add validation, authorization and tests.\n- Do not run or suggest destructive commands without warning me.\n- At the end list how I can verify it:\n${slice.verify.map((v) => `  * ${v}`).join('\n')}\n`
}
