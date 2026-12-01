import { describe, expect, it } from 'vitest'
import { CHECKED, ENV_TEMPLATE, HOSTINGER_LARAVEL as wf, NGINX_CONF, SCENE, SRC, STEPS } from '../features/cloud/hostingerLaravel'
import { getProvider } from '../features/cloud/providers'
import { buildSequence } from '../lib/sequence'

const allText = JSON.stringify(wf)

describe('Hostinger Laravel VPS workflow: structure', () => {
  it('has the 20 stages in the requested order', () => {
    expect(STEPS.map((s) => s.n)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1))
    expect(STEPS.map((s) => s.id)).toEqual(['prerequisites', 'provisioning', 'ssh-concepts', 'updates', 'php', 'composer', 'mysql', 'redis', 'deploy-code', 'env',
      'permissions', 'nginx', 'dns', 'ssl', 'queue-scheduler', 'hardening', 'backups', 'verify', 'monitoring', 'rollback'])
    expect(new Set(STEPS.map((s) => s.id)).size).toBe(20)
  })
  it('every stage has all required teaching fields in both languages', () => {
    for (const s of STEPS) {
      expect(s.title.length, s.id).toBeGreaterThan(3)
      expect(s.why.en.length, s.id).toBeGreaterThan(20); expect(s.why.hi.length, s.id).toBeGreaterThan(20)
      expect(s.what.en.length, s.id).toBeGreaterThan(20); expect(s.what.hi.length, s.id).toBeGreaterThan(20)
      expect(s.expected.length, s.id).toBeGreaterThan(10)
      expect(s.errors.length, s.id).toBeGreaterThan(0)
      expect(s.warnings.length, s.id).toBeGreaterThan(0)
      expect(s.checklist.length, s.id).toBeGreaterThan(0)
      expect(s.sources.length, s.id).toBeGreaterThan(0)
      for (const c of s.commands) { expect(c.purpose.en && c.purpose.hi && c.sample, `${s.id}: ${c.cmd}`).toBeTruthy() }
    }
  })
  it('checklist keys are unique so progress cannot collide', () => {
    const keys = STEPS.flatMap((s) => s.checklist.map((_, i) => `${s.id}:${i}`))
    expect(new Set(keys).size).toBe(keys.length)
  })
})

describe('Hostinger Laravel VPS workflow: honesty rules', () => {
  it('is never labelled CURRENT and states why', () => {
    expect(wf.meta.status).toBe('review-needed')
    expect(wf.meta.statusReason.length).toBeGreaterThan(2)
    expect(wf.meta.screenshots).toBe('none-captured')
    expect(wf.meta.mode).toBe('LIVE GUIDED')
    expect(getProvider('hostinger')?.workflows[0].status).toBe('review-needed')
    expect(getProvider('hostinger')?.verifiedOn).toBeNull() // provider-level service list is still unverified
  })
  it('sources: fetched ones have https URL and check date; unfetched ones are labelled generic with no date', () => {
    for (const s of Object.values(SRC)) {
      if (s.kind === 'generic-linux') { expect(s.url).toBeNull(); expect(s.checkedOn).toBeNull() }
      else { expect(s.url).toMatch(/^https:\/\//); expect(s.checkedOn).toBe(CHECKED) }
    }
  })
  it('steps that rely only on generic knowledge list what is unverified', () => {
    for (const s of STEPS) {
      if (s.sources.some((x) => x.kind === 'generic-linux')) expect(s.unverified?.length, s.id).toBeGreaterThan(0)
    }
  })
  it('dashboard paths only claim verification when a Hostinger source backs the step', () => {
    for (const s of STEPS.filter((x) => x.dashboard)) {
      expect(s.dashboard!.trail.length).toBeGreaterThan(2)
      if (s.dashboard!.verified) expect(s.sources.some((x) => x.kind === 'hostinger-official'), s.id).toBe(true)
    }
  })
  it('contains no invented prices, plan names or fake screenshots', () => {
    expect(allText).not.toMatch(/[$€£₹]\s?\d|\bUSD\b|\bINR\b|\/mo\b|per month|KVM\s?\d|\.png|\.jpe?g/i)
  })
  it('contains no secrets: placeholders only, APP_KEY empty, only reserved example domain and documentation IPs', () => {
    expect(ENV_TEMPLATE).toMatch(/^APP_KEY=\s+#/m)
    expect(ENV_TEMPLATE).toMatch(/^DB_PASSWORD=\s+#/m)
    expect(ENV_TEMPLATE).toContain('APP_DEBUG=false')
    expect(allText).not.toMatch(/BEGIN (RSA|OPENSSH|PRIVATE)|AKIA[0-9A-Z]{12}|base64:[A-Za-z0-9+/=]{20,}|ghp_[A-Za-z0-9]{20,}/)
    const ips = allText.match(/\b\d{1,3}(\.\d{1,3}){3}\b/g) ?? []
    for (const ip of ips) expect(['203.0.113.10', '127.0.0.1', '1.1.1.1', '0.0.0.0'].includes(ip), ip).toBe(true)
  })
})

describe('Hostinger Laravel VPS workflow: command safety classification', () => {
  const cmds = STEPS.flatMap((s) => s.commands.map((c) => ({ s: s.id, ...c })))
  it('has commands and every one is classified', () => {
    expect(cmds.length).toBeGreaterThan(50)
    for (const c of cmds) expect(['read-only', 'changes-server', 'destructive']).toContain(c.risk)
  })
  it('destructive commands always carry a warning', () => {
    const d = cmds.filter((c) => c.risk === 'destructive')
    expect(d.length).toBeGreaterThan(2)
    for (const c of d) expect(c.warning?.length, c.cmd).toBeGreaterThan(20)
  })
  it('dangerous patterns are classified destructive or absent', () => {
    for (const c of cmds) {
      if (/\bufw enable\b|migrate:rollback|mysql .*<|\brm -rf\b|\bDROP\b|\bchmod -R 777\b|--ignore-platform-reqs?\b|\bformat\b|\bmkfs\b/.test(c.cmd)) {
        expect(c.risk, c.cmd).toBe('destructive')
      }
    }
    expect(cmds.some((c) => /rm -rf|chmod -R 777|mkfs/.test(c.cmd))).toBe(false)
  })
  it('read-only commands do not write, install or restart', () => {
    for (const c of cmds.filter((x) => x.risk === 'read-only')) expect(c.cmd, c.cmd).not.toMatch(/\bapt (install|upgrade)\b|systemctl (restart|reload|enable|start|stop)|\brm\b|\bsed -i\b|\bchmod\b|\bchown\b|> ~?\//)
  })
  it('no command asks for a password or private key inline', () => {
    for (const c of cmds) expect(c.cmd, c.cmd).not.toMatch(/(^|\s)-p\S+|--password|PASSWORD=|id_rsa(?!\.pub)|id_ed25519(?!\.pub)|\.pem/)
  })
  it('firewall: SSH is allowed before ufw enable', () => {
    const order = cmds.filter((c) => c.s === 'hardening').map((c) => c.cmd)
    const allow = order.findIndex((c) => /ufw allow OpenSSH/.test(c))
    const enable = order.findIndex((c) => /ufw enable/.test(c))
    expect(allow).toBeGreaterThanOrEqual(0); expect(enable).toBeGreaterThan(allow)
  })
})

describe('Hostinger Laravel VPS workflow: configuration examples', () => {
  it('Nginx config follows the Laravel docs pattern and balances braces', () => {
    expect(NGINX_CONF).toContain('root /var/www/example.com/public;')
    expect(NGINX_CONF).toContain('try_files $uri $uri/ /index.php?$query_string;')
    expect(NGINX_CONF).toContain('fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;')
    expect(NGINX_CONF).toContain('deny all;')
    expect((NGINX_CONF.match(/{/g) ?? []).length).toBe((NGINX_CONF.match(/}/g) ?? []).length)
    expect(NGINX_CONF).not.toMatch(/root [^;]*example\.com;/) // never serve the project root
  })
  it('PHP version in commands matches the Nginx socket and Laravel 12 minimum', () => {
    const php = STEPS.flatMap((s) => s.commands.map((c) => c.cmd)).filter((c) => /php8\.\d/.test(c))
    for (const c of php) expect(c).toMatch(/php8\.3/)
    expect(STEPS.find((s) => s.id === 'php')!.warnings.concat(STEPS.find((s) => s.id === 'php')!.errors.flatMap((e) => [e.problem, e.fix])).join(' ')).toMatch(/8\.2/)
  })
  it('database user is dedicated, not root', () => {
    expect(ENV_TEMPLATE).toContain('DB_USERNAME=laravel_app')
    expect(ENV_TEMPLATE).not.toMatch(/DB_USERNAME=root/)
  })
})

describe('Hostinger Laravel VPS workflow: 3D scene', () => {
  it('matches the requested deployment flow and has failure scenarios for every component', () => {
    expect(SCENE.nodes.map((n) => n.title)).toEqual(['User', 'DNS', 'VPS', 'Firewall', 'Nginx', 'PHP-FPM', 'Laravel', 'MySQL / Redis'])
    for (const n of SCENE.nodes) { expect(n.fails?.length, n.id).toBeGreaterThan(10); expect(n.purpose.length).toBeGreaterThan(10); expect(n.code.length).toBeGreaterThan(3) }
    expect(SCENE.mode).toBe('roundtrip')
    expect(buildSequence(SCENE.nodes.length, SCENE.mode).length).toBe(15)
  })
  it('every step maps to an existing scene node', () => {
    for (const s of STEPS) { expect(s.sceneNode).toBeDefined(); expect(s.sceneNode!).toBeLessThan(SCENE.nodes.length) }
  })
})
