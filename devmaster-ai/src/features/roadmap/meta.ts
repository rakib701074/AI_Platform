// Learning metadata for each roadmap technology, keyed by RoadmapCategory.id (slug of the title).
//  - objectives : what a learner should be able to do after the path (learning goals, not claims about existing content)
//  - prereqs    : technologies to learn first (must form an acyclic graph; tested)
//  - related    : useful companions that are NOT prerequisites
// Whether Theory / 3D Working / Practical Live actually exist is NOT stored here: see TOPIC_LINKS, which points at real lessons,
// and TopicModes, which derives the three modes from those lessons' data.

export interface TechMeta { objectives: string[]; prereqs: string[]; related?: string[] }

export const META: Record<string, TechMeta> = {
  'computer-and-web-fundamentals': { objectives: ['Explain what happens between typing a URL and seeing a page', 'Tell client, server, DNS, IP and HTTP apart', 'Use a terminal for basic tasks'], prereqs: [] },
  html: { objectives: ['Structure a page with semantic elements', 'Build accessible forms with built-in validation', 'Read the DOM tree a browser builds'], prereqs: ['computer-and-web-fundamentals'] },
  css: { objectives: ['Lay out pages with Flexbox and Grid', 'Make a layout responsive with media queries', 'Explain the cascade and specificity'], prereqs: ['html'] },
  javascript: { objectives: ['Use variables, functions and arrays confidently', 'Explain the event loop and async/await', 'Fetch JSON from an API and show it on a page'], prereqs: ['html'], related: ['css'] },
  typescript: { objectives: ['Describe data with types and interfaces', 'Catch mistakes at compile time', 'Type function inputs and API responses'], prereqs: ['javascript'] },
  react: { objectives: ['Build UIs from components and props', 'Manage state and effects correctly', 'Explain how a state change reaches the DOM'], prereqs: ['javascript', 'css'], related: ['typescript'] },
  'next-js': { objectives: ['Explain server vs client rendering', 'Create routes and data-fetching pages', 'Understand how rendering affects SEO'], prereqs: ['react'], related: ['seo'] },
  php: { objectives: ['Write PHP that generates HTML on the server', 'Handle forms and sessions', 'Connect PHP to a database safely'], prereqs: ['computer-and-web-fundamentals'] },
  laravel: { objectives: ['Follow a request through route, middleware, controller and response', 'Use Eloquent models and migrations', 'Add authentication and validation'], prereqs: ['php'], related: ['mysql', 'api-development'] },
  mysql: { objectives: ['Design tables with keys and relationships', 'Write SELECT, JOIN and WHERE queries', 'Explain what an index does'], prereqs: ['computer-and-web-fundamentals'], related: ['laravel'] },
  postgresql: { objectives: ['Compare PostgreSQL with MySQL', 'Use advanced types and constraints', 'Read a query plan'], prereqs: ['mysql'] },
  'database-engineering': { objectives: ['Normalize a schema and justify the trade-offs', 'Explain transactions and isolation', 'Tune a slow query with indexes'], prereqs: ['mysql'] },
  authentication: { objectives: ['Explain hashing, sessions, cookies and tokens', 'Implement login with safe password storage', 'Apply role-based access control'], prereqs: ['api-development'] },
  'api-development': { objectives: ['Design REST endpoints with correct methods and status codes', 'Validate input and return consistent errors', 'Document an API so other developers can use it'], prereqs: ['computer-and-web-fundamentals'], related: ['node-js', 'laravel'] },
  'ui-ux': { objectives: ['Sketch wireframes from user goals', 'Apply spacing, type and colour systems', 'Check a design for accessibility'], prereqs: ['html', 'css'] },
  'software-architecture': { objectives: ['Choose between monolith, modular monolith and microservices', 'Apply SOLID and common design patterns', 'Draw high-level and low-level designs'], prereqs: ['api-development', 'database-engineering'] },
  'system-design': { objectives: ['Estimate load and pick a scaling strategy', 'Use caching, queues and load balancing', 'Reason about failure and consistency'], prereqs: ['software-architecture'] },
  python: { objectives: ['Write and structure Python programs', 'Use packages and virtual environments', 'Build a small web API'], prereqs: ['computer-and-web-fundamentals'] },
  'node-js': { objectives: ['Run JavaScript on the server', 'Build an HTTP API with Express-style routing', 'Work with the npm ecosystem'], prereqs: ['javascript'], related: ['api-development'] },
  java: { objectives: ['Write object-oriented Java', 'Understand the JVM at a high level', 'Outline a Spring-style web app'], prereqs: ['computer-and-web-fundamentals'] },
  'c-': { objectives: ['Write C# with classes and LINQ', 'Understand .NET at a high level', 'Outline an ASP.NET web API'], prereqs: ['computer-and-web-fundamentals'] },
  flutter: { objectives: ['Build screens from widgets', 'Manage app state', 'Call a backend API from a mobile app'], prereqs: ['computer-and-web-fundamentals'] },
  'react-native': { objectives: ['Reuse React concepts for mobile', 'Navigate between screens', 'Call a backend API from a mobile app'], prereqs: ['react'] },
  electron: { objectives: ['Explain main vs renderer processes', 'Package a desktop app from web code', 'Handle desktop security basics'], prereqs: ['javascript', 'node-js'] },
  cybersecurity: { objectives: ['Recognise the OWASP Top 10 categories', 'Prevent SQL injection, XSS and CSRF', 'Use secrets and permissions safely'], prereqs: ['authentication'], related: ['devops'] },
  'ai-llm-rag-and-agents': { objectives: ['Explain tokens, prompts and context windows', 'Describe how retrieval-augmented generation works', 'Outline an agent that calls tools'], prereqs: ['python', 'api-development'] },
  seo: { objectives: ['Explain crawling, indexing and ranking', 'Write titles, metadata, sitemaps and robots.txt', 'Read Core Web Vitals'], prereqs: ['html'], related: ['next-js'] },
  'git-and-github': { objectives: ['Commit, branch and merge', 'Open and review a pull request', 'Resolve a merge conflict'], prereqs: ['computer-and-web-fundamentals'] },
  linux: { objectives: ['Navigate the file system and manage permissions', 'Manage processes and services', 'Read system logs to find out what went wrong'], prereqs: ['computer-and-web-fundamentals'] },
  docker: { objectives: ['Explain images vs containers', 'Write a Dockerfile', 'Use volumes and networks'], prereqs: ['linux'] },
  devops: { objectives: ['Describe a CI/CD pipeline', 'Automate build and test', 'Monitor and roll back a release'], prereqs: ['git-and-github', 'linux', 'docker'], related: ['cybersecurity'] },
  'aws-azure-and-gcp': { objectives: ['Map common services across the three clouds', 'Understand regions, networking and IAM', 'Estimate and control cloud cost'], prereqs: ['linux', 'docker'], related: ['deployment'] },
  'testing-and-debugging': { objectives: ['Write unit and feature tests', 'Reproduce and isolate a bug', 'Read a stack trace'], prereqs: ['javascript'], related: ['deployment'] },
  deployment: { objectives: ['Deploy an app to a server step by step', 'Configure a domain, DNS and SSL', 'Verify a release and roll back'], prereqs: ['devops'], related: ['aws-azure-and-gcp', 'testing-and-debugging'] },
  maintenance: { objectives: ['Plan backups and recovery', 'Monitor logs and uptime', 'Apply security updates safely'], prereqs: ['deployment'] },
}

// Advanced topics in these production-focused technologies form the fourth level, "Professional".
// This is a documented grouping rule applied to existing topics; no topic data was changed or invented.
export const PROFESSIONAL_CATEGORIES = ['software-architecture', 'system-design', 'devops', 'aws-azure-and-gcp', 'deployment', 'maintenance', 'cybersecurity']

// Roadmap topic (by exact name) -> real content elsewhere in the app. Only entries that exist are listed.
//  lesson  : a Learn lesson (Theory, 3D Working and Practical Live all live on /learn/:id)
//  mastery : an Interview Mastery topic (theory, 3D scene, demo and questions on /interview-mastery/:id)
//  loose   : the content is related, not an exact match
//  html     : a lesson of the HTML Course (/html/:id) with Theory, DOM lab, live editor with task checks, steps and quiz
//  verified : completion is decided by real task checks and a quiz, so the manual "Mark as complete" button is not offered
//  css      : CSS Course lessons (/css/:id). A topic naming several lessons completes only when ALL of them are genuinely complete.
//  js       : JavaScript Course lessons (/javascript/:id). A topic naming several lessons completes only when ALL of them are genuinely complete.
export interface TopicLink { lesson?: string; mastery?: string; html?: string; css?: string[]; js?: string[]; verified?: boolean; loose?: boolean }
export const TOPIC_LINKS: Record<string, TopicLink> = {
  'How the Internet Works': { lesson: 'lsn-internet' },
  'Routing, Controllers & Blade': { lesson: 'lsn-laravel', mastery: 'laravel' },
  'SELECT, WHERE & JOIN': { lesson: 'lsn-mysql', mastery: 'mysql' },
  'Semantic HTML': { html: 'semantic-structure', verified: true },
  'Forms & Validation': { html: 'forms', verified: true },
  'Flexbox & Grid': { css: ['flexbox', 'grid'], verified: true },
  'Responsive Design': { css: ['responsive'], verified: true },
  'Variables, Functions & Arrays': { js: ['variables', 'data-types', 'functions', 'arrays-objects', 'strings'], mastery: 'javascript', loose: true, verified: true },
  'Async JavaScript & Fetch': { mastery: 'javascript' },
  'Components & Props': { mastery: 'react' },
  'State & Effects': { mastery: 'react' },
}
