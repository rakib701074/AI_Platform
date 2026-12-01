import { describe, expect, it } from 'vitest'
import { PROVIDERS, freshness, getProvider } from '../features/cloud/providers'
import { NAV } from '../data/nav'

describe('cloud providers', () => {
  it('has the 12 requested providers with unique ids', () => {
    expect(PROVIDERS.map((p) => p.name)).toEqual([
      'Hostinger', 'AWS', 'Microsoft Azure', 'Google Cloud Platform', 'DigitalOcean', 'Cloudflare',
      'Vercel', 'Netlify', 'Render', 'Railway', 'Vultr', 'Hetzner'])
    expect(new Set(PROVIDERS.map((p) => p.id)).size).toBe(PROVIDERS.length)
  })
  it('every provider links to https official docs', () => {
    for (const p of PROVIDERS) expect(p.docsUrl).toMatch(/^https:\/\//)
  })
  it('never claims verification that has not happened', () => {
    for (const p of PROVIDERS) {
      if (!p.verifiedOn) { expect(p.serviceListVerified).toBe(false); expect(freshness(p).label).toBe('Not yet verified') }
    }
  })
  it('lookup works and the route is in the navigation', () => {
    expect(getProvider('aws')?.services).toContain('EC2')
    expect(getProvider('nope')).toBeUndefined()
    expect(NAV.some((n) => n.path === '/cloud')).toBe(true)
  })
})
