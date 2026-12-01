// Cloud & Hosting Academy - provider catalog.
// Integrity rules:
//  - `verifiedOn` is null until a human/automated check against the official docs is recorded. The UI shows "Not yet verified".
//  - `services` are only the services named in the product requirements; they are flagged `serviceListVerified: false`
//    until checked against the provider's own documentation. Providers without a requirement list get an empty list.
//  - No official logos are bundled (licensing not reviewed). The UI renders a neutral monogram, labelled as such.
//  - No prices, regions or limits are stored here.

export type Category = 'Shared / VPS hosting' | 'Hyperscale cloud' | 'Developer cloud' | 'Edge / CDN / DNS' | 'Frontend platform' | 'App platform (PaaS)'
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'
export type WorkflowStatus = 'planned' | 'draft' | 'current' | 'review-needed' | 'outdated'

export interface Provider {
  id: string
  name: string
  category: Category
  difficulty: Difficulty
  docsUrl: string
  services: string[]
  serviceListVerified: boolean
  verifiedOn: string | null        // ISO date of last verification against official sources
  workflows: { title: string; status: WorkflowStatus; to?: string }[]
  note?: string
}

const unverified = { serviceListVerified: false, verifiedOn: null }

export const PROVIDERS: Provider[] = [
  {
    id: 'hostinger', name: 'Hostinger', category: 'Shared / VPS hosting', difficulty: 'Beginner',
    docsUrl: 'https://support.hostinger.com/', ...unverified,
    services: ['Shared Hosting', 'VPS Hosting', 'hPanel', 'Domain Management', 'DNS', 'SSL', 'Email', 'MySQL', 'Website Deployment', 'Backups'],
    workflows: [{ title: 'Deploy Laravel on a VPS', status: 'review-needed', to: '/cloud/hostinger/laravel-vps' }],
  },
  {
    id: 'aws', name: 'AWS', category: 'Hyperscale cloud', difficulty: 'Advanced',
    docsUrl: 'https://docs.aws.amazon.com/', ...unverified,
    services: ['EC2', 'S3', 'RDS', 'VPC', 'Route 53', 'IAM', 'CloudFront', 'Load Balancer', 'ECS', 'EKS', 'Lambda', 'CloudWatch'],
    workflows: [{ title: 'Deploy a web app on EC2', status: 'planned' }],
  },
  {
    id: 'azure', name: 'Microsoft Azure', category: 'Hyperscale cloud', difficulty: 'Advanced',
    docsUrl: 'https://learn.microsoft.com/azure/', ...unverified,
    services: ['Virtual Machines', 'App Service', 'Azure SQL', 'Storage', 'Networking', 'DNS', 'Monitoring'],
    workflows: [],
  },
  {
    id: 'gcp', name: 'Google Cloud Platform', category: 'Hyperscale cloud', difficulty: 'Advanced',
    docsUrl: 'https://cloud.google.com/docs', ...unverified, services: [], workflows: [],
  },
  {
    id: 'digitalocean', name: 'DigitalOcean', category: 'Developer cloud', difficulty: 'Intermediate',
    docsUrl: 'https://docs.digitalocean.com/', ...unverified,
    services: ['Droplets', 'App Platform', 'Managed Databases', 'Spaces', 'Networking', 'Backups'],
    workflows: [],
  },
  {
    id: 'cloudflare', name: 'Cloudflare', category: 'Edge / CDN / DNS', difficulty: 'Intermediate',
    docsUrl: 'https://developers.cloudflare.com/', ...unverified, services: [], workflows: [],
  },
  {
    id: 'vercel', name: 'Vercel', category: 'Frontend platform', difficulty: 'Beginner',
    docsUrl: 'https://vercel.com/docs', ...unverified, services: [], workflows: [],
  },
  {
    id: 'netlify', name: 'Netlify', category: 'Frontend platform', difficulty: 'Beginner',
    docsUrl: 'https://docs.netlify.com/', ...unverified, services: [], workflows: [],
  },
  {
    id: 'render', name: 'Render', category: 'App platform (PaaS)', difficulty: 'Beginner',
    docsUrl: 'https://render.com/docs', ...unverified, services: [], workflows: [],
  },
  {
    id: 'railway', name: 'Railway', category: 'App platform (PaaS)', difficulty: 'Beginner',
    docsUrl: 'https://docs.railway.com/', ...unverified, services: [], workflows: [],
  },
  {
    id: 'vultr', name: 'Vultr', category: 'Developer cloud', difficulty: 'Intermediate',
    docsUrl: 'https://docs.vultr.com/', ...unverified, services: [], workflows: [],
  },
  {
    id: 'hetzner', name: 'Hetzner', category: 'Developer cloud', difficulty: 'Intermediate',
    docsUrl: 'https://docs.hetzner.com/', ...unverified, services: [], workflows: [],
  },
]

export const getProvider = (id: string | undefined) => PROVIDERS.find((p) => p.id === id)

export function freshness(p: Provider): { label: string; tone: 'gray' | 'green' | 'amber' } {
  if (!p.verifiedOn) return { label: 'Not yet verified', tone: 'gray' }
  return { label: `Verified ${p.verifiedOn}`, tone: 'green' }
}

export const STATUS_LABEL: Record<WorkflowStatus, string> = {
  planned: 'PLANNED', draft: 'DRAFT', current: 'CURRENT', 'review-needed': 'REVIEW NEEDED', outdated: 'OUTDATED',
}
