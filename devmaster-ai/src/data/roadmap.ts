import type { Difficulty, RoadmapCategory, Topic } from '../types'

const B: Difficulty = 'Beginner'
const I: Difficulty = 'Intermediate'
const A: Difficulty = 'Advanced'

let n = 0
// Planned topic helper
const p = (name: string, hinglish: string, difficulty: Difficulty, exercise: string): Topic =>
  ({ id: `rm-${++n}`, name, hinglish, difficulty, exercise, status: 'planned' })
// Available (sample lesson written) topic helper
const a = (name: string, hinglish: string, difficulty: Difficulty, exercise: string, code: string): Topic =>
  ({ id: `rm-${++n}`, name, hinglish, difficulty, exercise, code, status: 'available' })

const cat = (title: string, topics: Topic[]): RoadmapCategory => ({
  id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), title, topics,
})

export const ROADMAP: RoadmapCategory[] = [
  cat('Computer and Web Fundamentals', [
    a('How the Internet Works', 'Browser jab URL type karta hai to DNS se IP milta hai, phir server request ka response bhejta hai.', B,
      'Draw the journey of https://example.com from browser to server on paper.', '# See DNS + HTTP in your terminal\nnslookup example.com\ncurl -I https://example.com'),
    p('Client-Server Model', 'Client request bhejta hai, server response deta hai - bas yehi web ka base hai.', B, 'List 5 clients and 5 servers you use daily.'),
  ]),
  cat('HTML', [
    a('Semantic HTML', 'div ki jagah header, nav, main, section use karo - SEO aur accessibility dono improve hoti hai.', B,
      'Build a blog page using header, nav, main, article, footer.', '<main>\n  <article>\n    <h1>My first post</h1>\n    <p>Namaste, world!</p>\n  </article>\n</main>'),
    a('Forms & Validation', 'Form se user data aata hai; required, pattern aur type se basic validation hoti hai.', B, 'Create a signup form with 5 validated fields.', '<form method="post" action="/signup">\n  <label for="email">Email</label>\n  <input id="email" name="email" type="email" required>\n  <button type="submit">Join</button>\n</form>'),
  ]),
  cat('CSS', [
    a('Flexbox & Grid', 'Flexbox ek direction ka layout karta hai, Grid rows aur columns dono ka.', B,
      'Recreate a 3-column pricing section that stacks on mobile.', '.cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 1rem;\n}'),
    a('Responsive Design', 'Mobile-first likho, phir media queries se bade screens ke liye badhao.', I, 'Make a navbar that collapses into a hamburger menu.', '.cards { display: grid; gap: 12px; }\n@media (min-width: 700px) {\n  .cards { grid-template-columns: repeat(3, 1fr); }\n}'),
  ]),
  cat('JavaScript', [
    a('Variables, Functions & Arrays', 'let/const se data store hota hai, functions reusable logic hote hain, array methods se list handle hoti hai.', B,
      'Filter an array of products under Rs 500 and sort by price.', 'const products = [{ n: "Pen", p: 20 }, { n: "Bag", p: 900 }]\nconst cheap = products.filter(x => x.p < 500).map(x => x.n)\nconsole.log(cheap)'),
    a('Async JavaScript & Fetch', 'Promise aur async/await se network calls bina UI freeze kiye hoti hain.', I,
      'Fetch a public JSON API and render a list.', 'async function load() {\n  const res = await fetch("https://api.example.com/users")\n  if (!res.ok) throw new Error(res.status)\n  return res.json()\n}'),
  ]),
  cat('TypeScript', [
    a('Types & Interfaces', 'TypeScript code chalne se pehle hi galtiyan pakad leta hai.', I,
      'Type a User object and a function returning a user list.', 'interface User { id: number; name: string; email?: string }\nconst greet = (u: User): string => `Hi ${u.name}`'),
    p('Generics', 'Generics se ek hi function alag-alag types par safely chalta hai.', A, 'Write a generic useFetch<T> hook.'),
  ]),
  cat('React', [
    a('Components & Props', 'Component UI ka chhota reusable tukda hai; props se data parent se child jata hai.', B,
      'Build a reusable Card component and render 6 of them.', 'function Card({ title }: { title: string }) {\n  return <div className="card">{title}</div>\n}'),
    a('State & Effects', 'useState se UI ka data badalta hai, useEffect side-effects (API call) handle karta hai.', I,
      'Create a counter and a live search filter.', 'const [count, setCount] = useState(0)\n<button onClick={() => setCount(c => c + 1)}>{count}</button>'),
  ]),
  cat('Next.js', [
    p('App Router & Server Components', 'Next.js mein routing folders se hoti hai aur server components fast pages dete hain.', I, 'Create /blog and /blog/[slug] routes.'),
    p('SSR, SSG & ISR', 'Page server par bane, build time par bane, ya beech-beech mein refresh ho - teeno ke use cases alag hain.', A, 'Explain which rendering mode suits a news site.'),
  ]),
  cat('PHP', [
    a('PHP Basics', 'PHP server par chalta hai aur HTML generate karke browser ko bhejta hai.', B,
      'Write a script that prints a multiplication table.', '<?php\n$name = "Asha";\nforeach ([1, 2, 3] as $i) {\n    echo "$name x $i<br>";\n}'),
    p('OOP in PHP', 'Class, object, inheritance aur interface se code organised hota hai.', I, 'Model Student and Teacher classes.'),
  ]),
  cat('Laravel', [
    a('Routing, Controllers & Blade', 'Route URL ko controller se jodta hai, controller Blade view return karta hai.', I,
      'Create a /students route that lists students.', "// routes/web.php\nRoute::get('/students', [StudentController::class, 'index']);"),
    p('Eloquent Relationships', 'hasMany aur belongsTo se tables ke beech ka relation code mein likhte hain.', I, 'Relate Student to Class and Fee.'),
  ]),
  cat('MySQL', [
    a('SELECT, WHERE & JOIN', 'SELECT se data nikalte hain, WHERE se filter, JOIN se do tables milate hain.', B,
      'Open the MySQL Lab and list students with their class names.', 'SELECT s.name, c.name AS class\nFROM students s\nJOIN classes c ON c.id = s.class_id\nWHERE c.name = "10-A";'),
    p('Indexes & Query Tuning', 'Index se search tez hoti hai, lekin write thoda slow - balance zaroori hai.', A, 'Use EXPLAIN on a slow query.'),
  ]),
  cat('PostgreSQL', [
    p('Postgres Basics', 'MySQL jaisa relational DB, par JSONB aur advanced features ke saath.', I, 'Install locally and create a table.'),
    p('JSONB & Full-text Search', 'JSON ko bhi query kar sakte ho aur text search built-in hai.', A, 'Search articles by keyword.'),
  ]),
  cat('Database Engineering', [
    p('Normalization', 'Duplicate data hatane ke liye tables ko 1NF, 2NF, 3NF mein todte hain.', I, 'Normalize an invoice sheet to 3NF.'),
    p('Transactions & Locking', 'Paisa transfer jaisa kaam ya to poora hoga ya bilkul nahi - yahi ACID hai.', A, 'Write a bank-transfer transaction.'),
  ]),
  cat('Authentication', [
    p('Sessions vs Tokens', 'Session server par yaad rakhta hai, token client ke paas hota hai.', I, 'Compare cookie sessions and JWT.'),
    p('OAuth & Social Login', 'Google se login karne ka secure tareeka bina password dekhe.', A, 'Sketch the OAuth code flow.'),
  ]),
  cat('API Development', [
    p('REST Design', 'URL nouns hote hain, HTTP method verb - GET /students, POST /students.', I, 'Design endpoints for a library app.'),
    p('Versioning & Pagination', '/v1 se purane clients safe rehte hain; pagination se response chhota rehta hai.', I, 'Add ?page= and ?per_page=.'),
  ]),
  cat('UI/UX', [
    p('Design Principles', 'Contrast, spacing aur hierarchy se interface saaf dikhta hai.', B, 'Redesign a cluttered form.'),
    p('Figma & Design Systems', 'Reusable components aur tokens se poori team ek jaisa UI banati hai.', I, 'Create a button component set.'),
  ]),
  cat('Software Architecture', [
    p('MVC & Layered Architecture', 'Model data, View UI, Controller beech ka traffic police.', I, 'Map a Laravel app to MVC.'),
    p('SOLID & Design Patterns', 'Clean code ke 5 principles aur common solutions.', A, 'Refactor a god-class.'),
  ]),
  cat('System Design', [
    p('Load Balancing & Caching', 'Traffic ko servers mein baantna aur baar-baar wala data cache karna.', A, 'Design a URL shortener.'),
    p('Queues & Event-driven Systems', 'Slow kaam (email, report) background queue mein bhejte hain.', A, 'Add a queue to an order flow.'),
  ]),
  cat('Python', [
    p('Python Basics', 'Simple syntax, scripting aur automation ke liye best.', B, 'Write a file-renamer script.'),
    p('FastAPI / Django', 'Python se backend APIs aur full websites banti hain.', I, 'Build a /health endpoint.'),
  ]),
  cat('Node.js', [
    p('Node & Express', 'JavaScript ko server par chalane wala runtime.', I, 'Create a REST API with Express.'),
    p('npm & Modules', 'Packages install karna aur apna code modules mein todna.', B, 'Publish a tiny local package.'),
  ]),
  cat('Java', [
    p('Java Fundamentals', 'Strongly typed OOP language - enterprise aur Android mein popular.', I, 'Model a bank account class.'),
    p('Spring Boot Intro', 'Java mein production-grade APIs jaldi banane ka framework.', A, 'Expose a /hello endpoint.'),
  ]),
  cat('C#', [
    p('C# & .NET Basics', 'Microsoft ecosystem ki main language - web, desktop aur games.', I, 'Create a console to-do app.'),
    p('ASP.NET Core', 'C# se fast Web APIs aur MVC apps.', A, 'Build a minimal API.'),
  ]),
  cat('Flutter', [
    p('Widgets & Layouts', 'Flutter mein har cheez widget hai; ek codebase se Android aur iOS.', I, 'Build a login screen.'),
    p('State Management', 'Provider ya Riverpod se app ka data manage hota hai.', A, 'Add a cart with Provider.'),
  ]),
  cat('React Native', [
    p('Core Components', 'View, Text, Image - web ki div/p/img ki tarah mobile par.', I, 'Create a profile screen.'),
    p('Navigation & Native APIs', 'Screens ke beech jaana aur camera/location use karna.', A, 'Add tab navigation.'),
  ]),
  cat('Electron', [
    p('Desktop Apps with Web Tech', 'HTML/CSS/JS se Windows, Mac aur Linux desktop apps.', I, 'Package a notes app.'),
    p('IPC & Packaging', 'Main aur renderer process ke beech safe baat-cheet.', A, 'Add a save-to-disk feature.'),
  ]),
  cat('Cybersecurity', [
    p('OWASP Top 10', 'Sabse common web vulnerabilities - injection, broken auth, XSS.', I, 'Find XSS in a sample form.'),
    p('Hashing & Encryption', 'Password hash hota hai, data encrypt hota hai - dono alag hain.', I, 'Hash a password with bcrypt.'),
  ]),
  cat('AI, LLM, RAG and Agents', [
    p('LLM Basics & Prompting', 'LLM text predict karta hai; achhe prompt se achha output milta hai.', I, 'Write a structured prompt.'),
    p('RAG & Agents', 'RAG apne documents se answer deta hai; agents tools use karke kaam karte hain.', A, 'Design a doc-QA pipeline.'),
  ]),
  cat('SEO', [
    p('On-page SEO', 'Title, meta description, headings aur fast loading ranking improve karte hain.', B, 'Audit a page with Lighthouse.'),
    p('Sitemap & Robots', 'Google ko batana ki kaunse pages crawl karne hain.', B, 'Create sitemap.xml and robots.txt.'),
  ]),
  cat('Git and GitHub', [
    a('Git Basics', 'Git aapke code ke versions save karta hai; commit ek snapshot hai.', B,
      'Create a repo, make 3 commits and view the log.', 'git init\ngit add .\ngit commit -m "feat: first commit"\ngit log --oneline'),
    p('Branching & Pull Requests', 'Alag branch par kaam karo, phir PR se main mein merge karo.', I, 'Open a PR from a feature branch.'),
  ]),
  cat('Linux', [
    p('Terminal Essentials', 'ls, cd, grep, chmod - server par kaam karne ke basics.', B, 'Navigate and search logs.'),
    p('Permissions & Processes', 'Kaun file padh/likh sakta hai aur kaunsa process chal raha hai.', I, 'Fix a permission-denied error.'),
  ]),
  cat('Docker', [
    p('Images & Containers', 'Container app ko uski saari dependencies ke saath pack karta hai.', I, 'Dockerize a small web app.'),
    p('Docker Compose', 'App, DB aur Redis ek saath ek file se chalao.', I, 'Run Laravel + MySQL with compose.'),
  ]),
  cat('DevOps', [
    p('CI/CD Pipelines', 'Har push par tests aur deploy automatically chalte hain.', I, 'Build a GitHub Actions workflow.'),
    p('Nginx & Monitoring', 'Nginx traffic handle karta hai; monitoring se problems pehle dikhti hain.', A, 'Configure a reverse proxy.'),
  ]),
  cat('AWS, Azure and GCP', [
    p('Cloud Core Services', 'Compute, storage, database aur networking - teeno clouds mein same concepts.', I, 'Deploy a static site.'),
    p('IAM & Cost Control', 'Sahi permissions aur budget alerts bill-shock se bachate hain.', A, 'Set a billing alarm.'),
  ]),
  cat('Testing and Debugging', [
    p('Unit & Feature Tests', 'Chhote functions aur poore flows dono ko automatically test karo.', I, 'Write 5 PHPUnit/Vitest tests.'),
    p('Debugging Techniques', 'Logs, breakpoints aur reproduction steps se bug dhoondho.', B, 'Debug a failing API call.'),
  ]),
  cat('Deployment', [
    p('Shared Hosting vs VPS', 'Shared sasta par limited; VPS mein full control.', B, 'Deploy a PHP site to a VPS.'),
    p('Zero-downtime Releases', 'Blue-green ya rolling deploy se users ko pata bhi nahi chalta.', A, 'Plan a rollback.'),
  ]),
  cat('Maintenance', [
    p('Backups & Monitoring', 'Regular backup aur alerts production ki jaan hain.', I, 'Schedule a nightly DB backup.'),
    p('Refactoring & Tech Debt', 'Chhote-chhote improvements se code long-term healthy rehta hai.', I, 'Refactor one legacy function.'),
  ]),
]

export const ALL_TOPICS = ROADMAP.flatMap((c) => c.topics.map((t) => ({ ...t, category: c.title })))
