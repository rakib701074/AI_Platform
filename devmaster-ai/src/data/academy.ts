import type { AcademyConfig, Lesson } from '../types'

const L = (id: string, title: string, body: string, code?: string, lang?: string): Lesson => ({ id, title, body, code, lang })

export const ACADEMY: Record<string, AcademyConfig> = {
  '/web-development': {
    title: 'Web Development', subtitle: 'How the web actually works, end to end',
    tools: ['Browser DevTools', 'VS Code', 'Postman', 'Chrome Lighthouse'],
    sections: [
      { title: 'Foundations', lessons: [
        L('web-1', 'URL, DNS and HTTP', 'URL mein protocol, domain, path aur query hota hai. DNS domain ko IP address mein badalta hai, phir HTTP se request jati hai.', 'https://shop.example.com:443/products?id=7#reviews\n└ scheme └ host          └ port └ path     └ query └ fragment', 'text'),
        L('web-2', 'HTTP Methods & Status Codes', 'GET data padhta hai, POST naya banata hai, PUT/PATCH update, DELETE hataata hai. 2xx success, 4xx client error, 5xx server error.', '200 OK  201 Created  301 Moved  400 Bad Request\n401 Unauthorized  403 Forbidden  404 Not Found  500 Server Error', 'text'),
        L('web-3', 'Frontend vs Backend', 'Frontend wo hai jo user dekhta hai; backend business logic, database aur security sambhalta hai.'),
      ] },
      { title: 'Browser Tools', lessons: [
        L('web-4', 'DevTools Network Tab', 'Network tab mein har request, response, header aur time dikhta hai - debugging ka sabse bada hathiyar.'),
        L('web-5', 'Hosting & Domains', 'Domain naam hai, hosting ghar. Dono ko DNS A record se jodte hain.'),
      ] },
    ],
  },
  '/frontend': {
    title: 'Frontend Academy', subtitle: 'HTML, CSS, JavaScript and TypeScript fundamentals',
    tools: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'Tailwind CSS'],
    sections: [
      { title: 'HTML & CSS', lessons: [
        L('fe-1', 'Page skeleton', 'Har page ka basic structure: doctype, head (meta, title) aur body.', '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>My Page</title>\n</head>\n<body><h1>Hello</h1></body>\n</html>', 'html'),
        L('fe-2', 'Box model', 'Har element = content + padding + border + margin. box-sizing: border-box se width predictable rehti hai.', '*, *::before, *::after { box-sizing: border-box; }\n.card { padding: 1rem; border: 1px solid #ddd; margin: 1rem; }', 'css'),
        L('fe-3', 'Flexbox centering', 'Kisi bhi cheez ko beech mein laane ka sabse aasan tareeka.', '.center { display: flex; justify-content: center; align-items: center; min-height: 100vh; }', 'css'),
      ] },
      { title: 'JavaScript', lessons: [
        L('fe-4', 'DOM events', 'JS se page ke elements select karke click jaise events sun sakte hain.', 'document.querySelector("#btn").addEventListener("click", () => {\n  document.body.classList.toggle("dark")\n})', 'js'),
        L('fe-5', 'Array methods', 'map, filter, reduce - loops ka clean alternative.', 'const total = [10, 20, 30].reduce((s, n) => s + n, 0) // 60', 'js'),
        L('fe-6', 'TypeScript union types', 'Ek variable ke limited values define karke bugs rok sakte ho.', 'type Status = "pending" | "paid" | "failed"\nconst s: Status = "paid"', 'ts'),
      ] },
    ],
  },
  '/backend': {
    title: 'Backend Academy', subtitle: 'Servers, routing, data flow and architecture',
    tools: ['PHP', 'Node.js', 'Python', 'MySQL', 'Redis', 'Nginx'],
    sections: [
      { title: 'Core Concepts', lessons: [
        L('be-1', 'Request lifecycle', 'Request aati hai, router controller dhoondta hai, controller service/DB se data leta hai aur response bhejta hai.'),
        L('be-2', 'MVC pattern', 'Model = data, View = output, Controller = flow control. Code organised aur testable rehta hai.'),
        L('be-3', 'Validation & error handling', 'User input pe kabhi bharosa mat karo - validate karo aur sahi status code lautao.', 'if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {\n    http_response_code(422);\n    exit(json_encode(["error" => "Invalid email"]));\n}', 'php'),
      ] },
      { title: 'Scaling Basics', lessons: [
        L('be-4', 'Caching with Redis', 'Baar-baar wali heavy query ka result memory mein rakho - response milliseconds mein.'),
        L('be-5', 'Queues & background jobs', 'Email bhejna jaisa slow kaam queue mein daalo, user ko turant response do.'),
      ] },
    ],
  },
  '/php-laravel': {
    title: 'PHP & Laravel', subtitle: 'From plain PHP to Laravel 12 applications',
    tools: ['PHP 8.x', 'Composer', 'Laravel 12', 'Artisan', 'Eloquent', 'Blade'],
    sections: [
      { title: 'PHP Fundamentals', lessons: [
        L('php-1', 'Variables & arrays', 'PHP mein variable $ se shuru hota hai. Associative arrays JSON jaise hote hain.', '<?php\n$student = ["name" => "Rohan", "marks" => [78, 91, 85]];\necho $student["name"] . " avg: " . array_sum($student["marks"]) / 3;', 'php'),
        L('php-2', 'PDO prepared statements', 'SQL injection se bachne ka pakka tareeka - kabhi user input ko SQL mein concat mat karo.', '$stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");\n$stmt->execute([$email]);\n$user = $stmt->fetch();', 'php'),
      ] },
      { title: 'Laravel', lessons: [
        L('php-3', 'Artisan scaffolding', 'Artisan commands se model, migration, controller ek saath ban jaate hain.', 'composer create-project laravel/laravel school-erp\nphp artisan make:model Student -mfc\nphp artisan migrate', 'bash'),
        L('php-4', 'Eloquent relationships', 'Relation ek baar likho, phir $student->class se data mil jayega.', "class Student extends Model {\n    public function class() { return $this->belongsTo(SchoolClass::class); }\n    public function fees()  { return $this->hasMany(Fee::class); }\n}", 'php'),
        L('php-5', 'Form requests & policies', 'Validation FormRequest mein, permission Policy mein - controller patla rehta hai.'),
      ] },
    ],
  },
  '/react-nextjs': {
    title: 'React & Next.js', subtitle: 'Build fast, component-driven interfaces',
    tools: ['React 19', 'TypeScript', 'Vite', 'Next.js', 'React Router'],
    sections: [
      { title: 'React', lessons: [
        L('rx-1', 'useState', 'State badalte hi React UI ko dobara draw karta hai.', 'const [open, setOpen] = useState(false)\nreturn <button onClick={() => setOpen(!open)}>{open ? "Hide" : "Show"}</button>', 'tsx'),
        L('rx-2', 'useEffect & data fetching', 'Component dikhne ke baad API call karne ke liye useEffect use hota hai.', 'useEffect(() => {\n  fetch("/api/students").then(r => r.json()).then(setStudents)\n}, [])', 'tsx'),
        L('rx-3', 'Lists & keys', 'Har list item ko unique key do taaki React sahi update kare.'),
      ] },
      { title: 'Next.js', lessons: [
        L('rx-4', 'File-based routing', 'app/blog/[slug]/page.tsx automatically /blog/anything route ban jata hai.'),
        L('rx-5', 'Server vs client components', 'Server components JS bundle chhota rakhte hain; interactivity ke liye "use client" lagao.'),
      ] },
    ],
  },
  '/api-lab': {
    title: 'API Integration Lab', subtitle: 'REST design, headers, auth and error handling',
    tools: ['fetch', 'Postman', 'cURL', 'OpenAPI', 'JWT'],
    sections: [
      { title: 'REST Basics', lessons: [
        L('api-1', 'REST resource design', 'URLs mein nouns (plural), actions mein HTTP verbs.', 'GET    /api/students\nPOST   /api/students\nGET    /api/students/12\nPATCH  /api/students/12\nDELETE /api/students/12', 'text'),
        L('api-2', 'Request & response anatomy', 'Request: method + URL + headers + body. Response: status + headers + body.', 'POST /api/login HTTP/1.1\nContent-Type: application/json\n\n{"email":"a@b.com","password":"***"}\n\nHTTP/1.1 200 OK\n{"token":"eyJ..."}', 'http'),
      ] },
      { title: 'Integration', lessons: [
        L('api-3', 'Bearer token auth', 'Login ke baad mila token har request ke Authorization header mein bhejte hain.', 'fetch("/api/me", { headers: { Authorization: `Bearer ${token}` } })', 'js'),
        L('api-4', 'Handling errors & retries', 'response.ok check karo, 429 par retry-after respect karo, timeout lagao.'),
        L('api-5', 'Pagination & rate limits', 'Bade lists page-by-page aayein; rate limit server ko abuse se bachata hai.'),
      ] },
    ],
  },
  '/security': {
    title: 'Security Center', subtitle: 'Defensive web security essentials',
    tools: ['OWASP Top 10', 'HTTPS', 'bcrypt', 'CSP', 'Rate limiting'],
    sections: [
      { title: 'Common Vulnerabilities', lessons: [
        L('sec-1', 'SQL injection', 'Input ko query mein jodne ke bajay prepared statements use karo.', '// BAD:  "SELECT * FROM users WHERE id = " . $_GET["id"]\n// GOOD: $pdo->prepare("SELECT * FROM users WHERE id = ?")', 'php'),
        L('sec-2', 'XSS', 'User ka diya text page mein dikhane se pehle escape karo; React ye by-default karta hai.', 'echo htmlspecialchars($comment, ENT_QUOTES, "UTF-8");', 'php'),
        L('sec-3', 'CSRF', 'Form ke saath secret token bhejo taaki dusri site aapke naam par request na kar sake.'),
      ] },
      { title: 'Hardening', lessons: [
        L('sec-4', 'Password storage', 'Password kabhi plain text mein nahi - bcrypt ya argon2 se hash karo.', '$hash = password_hash($password, PASSWORD_ARGON2ID);\npassword_verify($input, $hash);', 'php'),
        L('sec-5', 'Security checklist', 'HTTPS, secure cookies, rate limiting, least-privilege DB user, dependency updates, aur secrets .env mein.'),
      ] },
    ],
  },
  '/system-design': {
    title: 'System Design', subtitle: 'HLD, LLD, UML, architecture patterns and scaling',
    tools: ['draw.io', 'Mermaid', 'PlantUML', 'Excalidraw'],
    sections: [
      { title: 'HLD & LLD', lessons: [
        L('sd-1', 'High-Level Design', 'HLD mein boxes aur arrows: client, load balancer, app servers, DB, cache, queue.'),
        L('sd-2', 'Low-Level Design', 'LLD mein classes, methods, interfaces aur database schema ki detail hoti hai.'),
        L('sd-3', 'UML diagrams', 'Class, sequence aur ER diagrams team ko ek hi page par laate hain.', 'sequenceDiagram\n  Client->>API: POST /orders\n  API->>DB: insert order\n  API-->>Client: 201 Created', 'mermaid'),
      ] },
      { title: 'Patterns & Scaling', lessons: [
        L('sd-4', 'Architecture patterns', 'Monolith (simple), modular monolith (balanced), microservices (flexible par complex).'),
        L('sd-5', 'Scaling', 'Vertical = bada server. Horizontal = zyada servers + load balancer + stateless app + cache + read replicas.'),
      ] },
    ],
  },
  '/ui-ux': {
    title: 'UI/UX Design', subtitle: 'Wireframes, components and design systems',
    tools: ['Figma', 'Penpot', 'Contrast checkers', 'Storybook'],
    sections: [
      { title: 'Process', lessons: [
        L('ux-1', 'Wireframes first', 'Pehle grayscale layout banao; colors aur polish baad mein.', '+----------------------------+\n| Logo        Search   (o)    |\n+------+---------------------+\n| Nav  |  Card  Card  Card   |\n|      |  Table              |\n+------+---------------------+', 'text'),
        L('ux-2', 'User flows', 'User ka goal kaise poora hota hai - har step aur error state map karo.'),
      ] },
      { title: 'Systems', lessons: [
        L('ux-3', 'Design tokens', 'Colors, spacing aur radius ko variables banao taaki dark mode aur rebrand aasan ho.', ':root { --brand: #7c5cff; --radius: 12px; --space-4: 1rem; }', 'css'),
        L('ux-4', 'Accessibility basics', 'Contrast ratio 4.5:1, keyboard navigation, alt text aur focus states.'),
      ] },
    ],
  },
  '/python-node': {
    title: 'Python & Node.js', subtitle: 'Two popular backend ecosystems side by side',
    tools: ['Python 3', 'FastAPI', 'Node.js', 'Express', 'npm', 'pip'],
    sections: [
      { title: 'Python', lessons: [
        L('pn-1', 'Python in 5 minutes', 'Indentation hi syntax hai. List comprehension se chhota aur readable code.', 'marks = [78, 91, 85]\ntop = [m for m in marks if m > 80]\nprint(sum(top) / len(top))', 'python'),
        L('pn-2', 'FastAPI endpoint', 'Type hints se automatic validation aur docs.', 'from fastapi import FastAPI\napp = FastAPI()\n\n@app.get("/health")\ndef health():\n    return {"ok": True}', 'python'),
      ] },
      { title: 'Node.js', lessons: [
        L('pn-3', 'Express server', 'Chhota sa server sirf kuch lines mein.', 'import express from "express"\nconst app = express()\napp.get("/health", (_req, res) => res.json({ ok: true }))\napp.listen(3000)', 'js'),
        L('pn-4', 'Choosing a stack', 'Data/AI scripts ke liye Python; real-time aur JS-full-stack ke liye Node.js.'),
      ] },
    ],
  },
  '/mobile-desktop': {
    title: 'Mobile & Desktop Development', subtitle: 'Cross-platform apps from one codebase',
    tools: ['Flutter', 'React Native', 'Expo', 'Electron', 'Tauri'],
    sections: [
      { title: 'Mobile', lessons: [
        L('md-1', 'Native vs cross-platform', 'Native best performance deta hai; Flutter/React Native se ek code se dono platforms.'),
        L('md-2', 'Flutter widget', 'Flutter mein UI widgets ka tree hota hai.', "Scaffold(\n  appBar: AppBar(title: Text('Hello')),\n  body: Center(child: Text('Namaste')),\n)", 'dart'),
      ] },
      { title: 'Desktop', lessons: [
        L('md-3', 'Electron architecture', 'Main process (Node) window banata hai; renderer (Chromium) UI dikhata hai; IPC se baat hoti hai.'),
        L('md-4', 'Publishing basics', 'Play Store, App Store aur installer signing ke liye alag accounts aur steps chahiye.'),
      ] },
    ],
  },
  '/seo': {
    title: 'SEO Academy', subtitle: 'Metadata, sitemap, robots.txt and performance',
    tools: ['Lighthouse', 'Search Console', 'Schema.org', 'PageSpeed'],
    sections: [
      { title: 'Technical SEO', lessons: [
        L('seo-1', 'Metadata', 'Title (~60 chars) aur meta description (~155 chars) search result mein dikhte hain.', '<title>School ERP Software | Fees, Attendance, Exams</title>\n<meta name="description" content="Manage students, fees and exams in one place.">\n<link rel="canonical" href="https://example.com/">', 'html'),
        L('seo-2', 'sitemap.xml', 'Google ko batata hai kaunse URLs index karne hain.', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://example.com/</loc></url>\n  <url><loc>https://example.com/pricing</loc></url>\n</urlset>', 'xml'),
        L('seo-3', 'robots.txt', 'Crawlers ko batata hai kya crawl nahi karna.', 'User-agent: *\nDisallow: /admin/\nSitemap: https://example.com/sitemap.xml', 'text'),
      ] },
      { title: 'Performance', lessons: [
        L('seo-4', 'Core Web Vitals', 'LCP (loading), INP (interaction), CLS (layout shift) - teen main metrics.'),
        L('seo-5', 'Image optimisation', 'WebP/AVIF, width/height attributes aur lazy loading se page fast hota hai.'),
      ] },
    ],
  },
  '/git': {
    title: 'Git & GitHub', subtitle: 'Version control commands and team workflow',
    tools: ['git', 'GitHub', 'GitHub Actions', 'GitLens'],
    sections: [
      { title: 'Everyday Commands', lessons: [
        L('git-1', 'Save your work', 'Status dekho, stage karo, commit karo.', 'git status\ngit add -A\ngit commit -m "feat: add student list"', 'bash'),
        L('git-2', 'Branches', 'Har feature ke liye alag branch - main safe rehti hai.', 'git switch -c feature/fees\ngit push -u origin feature/fees', 'bash'),
        L('git-3', 'Undo safely', 'Commit hone se pehle restore, hone ke baad revert (history safe).', 'git restore file.txt\ngit revert <commit>', 'bash'),
      ] },
      { title: 'Team Workflow', lessons: [
        L('git-4', 'Pull request flow', 'Branch -> push -> PR -> review -> CI pass -> merge -> delete branch.'),
        L('git-5', 'Merge conflicts', 'Dono ne same line badli to Git puchta hai; markers hatao, sahi code rakho, commit karo.'),
      ] },
    ],
  },
  '/linux-devops': {
    title: 'Linux & DevOps', subtitle: 'Linux, Nginx and CI/CD in practice',
    tools: ['Ubuntu', 'Bash', 'Nginx', 'systemd', 'GitHub Actions'],
    sections: [
      { title: 'Linux', lessons: [
        L('ld-1', 'Essential commands', 'Server par roz kaam aane wale commands.', 'ls -la\ncd /var/www\ngrep -R "ERROR" storage/logs | tail\nchmod -R 775 storage', 'bash'),
        L('ld-2', 'Processes & logs', 'ps, top aur journalctl se pata chalta hai kya chal raha hai aur kyun fail hua.'),
      ] },
      { title: 'Web Server & CI/CD', lessons: [
        L('ld-3', 'Nginx server block', 'Nginx domain ko PHP-FPM ya app se jodta hai.', 'server {\n  listen 80;\n  server_name example.com;\n  root /var/www/app/public;\n  location / { try_files $uri /index.php?$query_string; }\n}', 'nginx'),
        L('ld-4', 'CI/CD pipeline', 'Push par automatically install, test, build aur deploy.', 'on: [push]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci && npm test', 'yaml'),
      ] },
    ],
  },
  '/docker-cloud': {
    title: 'Docker & Cloud', subtitle: 'Containers plus AWS, Azure and GCP concepts',
    tools: ['Docker', 'Compose', 'AWS', 'Azure', 'GCP'],
    sections: [
      { title: 'Docker', lessons: [
        L('dc-1', 'Dockerfile', 'Image ka recipe: base image, dependencies, code, start command.', 'FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nCMD ["npm", "start"]', 'dockerfile'),
        L('dc-2', 'Compose stack', 'App + DB ko ek file se chalao.', 'services:\n  app:\n    build: .\n    ports: ["8000:8000"]\n  db:\n    image: mysql:8\n    environment:\n      MYSQL_ROOT_PASSWORD: change-me', 'yaml'),
      ] },
      { title: 'Cloud Concepts', lessons: [
        L('dc-3', 'AWS / Azure / GCP map', 'Compute: EC2 / VM / Compute Engine. Storage: S3 / Blob / Cloud Storage. DB: RDS / Azure SQL / Cloud SQL.'),
        L('dc-4', 'Cloud safety', 'Least-privilege IAM, budgets/alerts, aur secrets ko secret manager mein rakho.'),
      ] },
    ],
  },
  '/testing': {
    title: 'Testing & QA', subtitle: 'Unit, feature, API and end-to-end testing',
    tools: ['PHPUnit', 'Pest', 'Vitest', 'Playwright', 'Postman'],
    sections: [
      { title: 'Test Types', lessons: [
        L('qa-1', 'Unit test', 'Ek chhota function alag se test hota hai.', 'import { expect, test } from "vitest"\ntest("adds", () => expect(2 + 3).toBe(5))', 'ts'),
        L('qa-2', 'Feature test (Laravel)', 'Poora request-response flow test hota hai.', "$this->postJson('/api/students', ['name' => 'Asha'])\n     ->assertCreated();", 'php'),
        L('qa-3', 'API test', 'Status code, JSON shape aur auth rules verify karo.'),
        L('qa-4', 'End-to-end test', 'Real browser mein user jaisa click karke poora flow check karna.', "await page.goto('/login')\nawait page.fill('#email', 'a@b.com')\nawait page.click('text=Sign in')", 'ts'),
      ] },
      { title: 'QA Practice', lessons: [
        L('qa-5', 'Bug report template', 'Title, steps to reproduce, expected vs actual, environment aur screenshot.'),
      ] },
    ],
  },
}

export const ACADEMY_LESSONS = Object.entries(ACADEMY).flatMap(([path, cfg]) =>
  cfg.sections.flatMap((s) => s.lessons.map((l) => ({ id: l.id, title: l.title, category: cfg.title, path }))),
)
