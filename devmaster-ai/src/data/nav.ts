import { FileCode2,
  Award, Bot, Box, Boxes, Briefcase, Container, Cpu, Code2, Database, FileText, GitBranch,
  Globe, GraduationCap, KeyRound, Layers, LayoutDashboard, Map as MapIcon, MessagesSquare, Network,
  Palette, Plug, Rocket, Search, Server, Settings, ShieldCheck, Smartphone, Sparkles, Atom,
  FlaskConical, Terminal, Cloud, Play, Radar, Hammer, Library, FileDown, FolderKanban, FileCode, type LucideIcon,
} from 'lucide-react'

export interface NavItem { path: string; label: string; icon: LucideIcon; group: string; desc: string }

export const NAV: NavItem[] = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview', desc: 'Your learning overview' },
  { path: '/learn', label: 'Start Learning', icon: Play, group: 'Overview', desc: 'Guided lessons with 3D, diagrams and commands' },
  { path: '/build', label: 'Build Any Software Project', icon: Hammer, group: 'Overview', desc: 'Idea to production, step by step' },
  { path: '/radar', label: 'Technology Radar', icon: Radar, group: 'Overview', desc: 'Live signals on new and rising technologies' },
  { path: '/roadmap', label: 'Learning Roadmap', icon: MapIcon, group: 'Overview', desc: 'Full curriculum, topic by topic' },
  { path: '/web-development', label: 'Web Development', icon: Globe, group: 'Academy', desc: 'How the web works' },
  { path: '/html', label: 'HTML Course', icon: FileCode, group: 'Academy', desc: 'Complete HTML: theory, DOM animation, live editor, quiz' },
  { path: '/css', label: 'CSS Course', icon: Palette, group: 'Academy', desc: 'Complete CSS: theory, interactive visuals, live editor, quiz' },
  { path: '/javascript', label: 'JavaScript Course', icon: FileCode2, group: 'Academy', desc: 'Complete JavaScript: theory, labs, sandboxed editor, quiz' },
  { path: '/frontend', label: 'Frontend Academy', icon: Layers, group: 'Academy', desc: 'HTML, CSS, JavaScript, TypeScript' },
  { path: '/backend', label: 'Backend Academy', icon: Server, group: 'Academy', desc: 'Servers, routing, architecture' },
  { path: '/php-laravel', label: 'PHP & Laravel', icon: Code2, group: 'Academy', desc: 'PHP fundamentals and Laravel 12' },
  { path: '/react-nextjs', label: 'React & Next.js', icon: Atom, group: 'Academy', desc: 'Component-driven UIs' },
  { path: '/mysql-lab', label: 'MySQL Database Lab', icon: Database, group: 'Labs', desc: 'Tables, keys, SQL playground' },
  { path: '/api-lab', label: 'API Integration Lab', icon: Plug, group: 'Labs', desc: 'REST, auth headers, status codes' },
  { path: '/auth-lab', label: 'OTP & Authentication', icon: KeyRound, group: 'Labs', desc: 'OTP, sessions, cookies, RBAC' },
  { path: '/security', label: 'Security Center', icon: ShieldCheck, group: 'Labs', desc: 'OWASP basics and checklists' },
  { path: '/visual-lab', label: '3D Tech Visual Lab', icon: Box, group: 'Labs', desc: 'See how systems really work' },
  { path: '/coding-lab', label: 'Live Coding Lab', icon: Terminal, group: 'Labs', desc: 'Edit and run HTML/CSS/JS' },
  { path: '/projects', label: 'Real-World Projects', icon: Rocket, group: 'Build', desc: 'Portfolio-grade projects' },
  { path: '/ai-teacher', label: 'AI Teacher', icon: GraduationCap, group: 'AI', desc: 'Ask doubts (local demo)' },
  { path: '/project-builder', label: 'AI Project Builder', icon: Sparkles, group: 'AI', desc: 'Idea to full project blueprint' },
  { path: '/agents', label: 'AI Agent Team', icon: Bot, group: 'AI', desc: '22 specialist agents' },
  { path: '/system-design', label: 'System Design', icon: Network, group: 'Specialisations', desc: 'HLD, LLD, UML, scaling' },
  { path: '/ui-ux', label: 'UI/UX Design', icon: Palette, group: 'Specialisations', desc: 'Wireframes and design systems' },
  { path: '/python-node', label: 'Python & Node.js', icon: Cpu, group: 'Specialisations', desc: 'Other backend ecosystems' },
  { path: '/mobile-desktop', label: 'Mobile & Desktop Development', icon: Smartphone, group: 'Specialisations', desc: 'Flutter, React Native, Electron' },
  { path: '/seo', label: 'SEO Academy', icon: Search, group: 'Specialisations', desc: 'Metadata, sitemap, performance' },
  { path: '/git', label: 'Git & GitHub', icon: GitBranch, group: 'DevOps', desc: 'Version control workflow' },
  { path: '/linux-devops', label: 'Linux & DevOps', icon: Boxes, group: 'DevOps', desc: 'Linux, Nginx, CI/CD' },
  { path: '/docker-cloud', label: 'Docker & Cloud', icon: Container, group: 'DevOps', desc: 'Containers, AWS, Azure, GCP' },
  { path: '/cloud', label: 'Cloud & Hosting Academy', icon: Cloud, group: 'DevOps', desc: 'Providers, hosting and deployment workflows' },
  { path: '/testing', label: 'Testing & QA', icon: FlaskConical, group: 'DevOps', desc: 'Unit, feature, API, E2E' },
  { path: '/interview-mastery', label: 'Interview Mastery', icon: GraduationCap, group: 'Career', desc: 'Theory, live demos, mock interviews' },
  { path: '/interview', label: 'Interview Preparation', icon: Briefcase, group: 'Career', desc: 'Role-based mock questions' },
  { path: '/client-simulator', label: 'Client Simulator', icon: MessagesSquare, group: 'Career', desc: 'Practise client conversations' },
  { path: '/documentation', label: 'Documentation & PDF', icon: FileText, group: 'Career', desc: 'Markdown notes and PDF export' },
  { path: '/progress', label: 'Progress & Certificates', icon: Award, group: 'Account', desc: 'Track and showcase progress' },
  { path: '/settings', label: 'Settings', icon: Settings, group: 'Account', desc: 'Theme, profile, reset data' },
]

// ---- Sidebar sections (16) --------------------------------------------------
// Every NAV page appears in exactly one section (tested). Sections without built pages are listed as PLANNED and are NOT links:
// no empty pages exist for them.
export interface NavSection { id: string; label: string; icon: LucideIcon; paths: string[]; planned?: string[]; itemLabels?: Record<string, string> }

export const SECTIONS: NavSection[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, paths: ['/'] },
  // Inside a section, a page whose title equals the section title is shown under a different name (no "Start Learning > Start Learning").
  { id: 'learn', label: 'Start Learning', icon: Play, itemLabels: { '/learn': 'Guided lessons' }, paths: ['/learn', '/html', '/css', '/javascript', '/web-development', '/frontend', '/backend', '/php-laravel', '/react-nextjs', '/python-node', '/mobile-desktop', '/system-design'] },
  { id: 'roadmap', label: 'Learning Roadmap', icon: MapIcon, paths: ['/roadmap'] },
  { id: 'radar', label: 'Technology Radar', icon: Radar, paths: ['/radar'] },
  { id: 'design', label: 'Design Studio', icon: Palette, paths: ['/ui-ux'], planned: ['Website builder'] },
  { id: 'builder', label: 'Project Builder', icon: Hammer, paths: ['/build', '/project-builder', '/projects'] },
  { id: 'labs', label: 'Interactive Labs', icon: FlaskConical, paths: ['/visual-lab', '/coding-lab', '/mysql-lab', '/api-lab', '/auth-lab', '/security', '/testing'] },
  { id: 'interview', label: 'Interview Academy', icon: GraduationCap, paths: ['/interview-mastery', '/interview', '/client-simulator'] },
  { id: 'cloud', label: 'Cloud & Hosting Academy', icon: Cloud, paths: ['/cloud'] },
  { id: 'devops', label: 'DevOps', icon: Boxes, paths: ['/git', '/linux-devops', '/docker-cloud'] },
  { id: 'seo', label: 'SEO Academy', icon: Search, paths: ['/seo'] },
  { id: 'ai', label: 'AI Academy', icon: Bot, paths: ['/ai-teacher', '/agents'] },
  { id: 'resources', label: 'Resource Hub', icon: Library, paths: [], planned: ['Free resource library'] },
  { id: 'workspace', label: 'My Workspace', icon: FolderKanban, paths: ['/progress', '/documentation'] },
  { id: 'pdf', label: 'PDF Generator', icon: FileDown, paths: [], planned: ['PDF export of lessons and notes'] },
  { id: 'settings', label: 'Settings', icon: Settings, paths: ['/settings'] },
]

export const isActivePath = (pathname: string, path: string) =>
  path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(path + '/')

export const sectionForPath = (pathname: string) =>
  SECTIONS.find((s) => s.paths.some((p) => isActivePath(pathname, p)))
