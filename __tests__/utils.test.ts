import { describe, it, expect } from 'vitest'
import { generatePrefillUrl, isValidUrl, normalizeUrl, generateAIDescriptions, isPaidReturn, slugify, withProfileDefaults, emptyProfile } from '../lib/utils'

describe('generatePrefillUrl', () => {
  it('should generate prefill URL with mapping', () => {
    const base = 'https://betalist.com/submit'
    const params = { name: 'LaunchList', url: 'https://launchlist.com', tagline: 'Get backlinks', description: 'Test desc' }
    const mapping = { name: 'name', url: 'url', tagline: 'pitch', description: 'description' }
    const result = generatePrefillUrl(base, params, mapping)
    expect(result).toContain('name=LaunchList')
    expect(result).toContain('url=https%3A%2F%2Flaunchlist.com')
    expect(result).toContain('pitch=Get+backlinks')
  })

  it('should handle missing mapping', () => {
    const base = 'https://example.com/submit'
    const params = { name: 'Test' }
    const mapping = {}
    const result = generatePrefillUrl(base, params, mapping)
    expect(result).toBe(base)
  })

  it('should handle invalid base URL fallback', () => {
    const base = '/submit'
    const params = { name: 'Test' }
    const mapping = { name: 'title' }
    const result = generatePrefillUrl(base, params, mapping)
    expect(result).toContain('title=Test')
  })
})

describe('isValidUrl', () => {
  it('validates URLs', () => {
    expect(isValidUrl('https://launchlist.com')).toBe(true)
    expect(isValidUrl('launchlist.com')).toBe(true)
    expect(isValidUrl('http://example.com')).toBe(true)
    expect(isValidUrl('not a url')).toBe(false)
    expect(isValidUrl('')).toBe(false)
  })
})

describe('normalizeUrl', () => {
  it('normalizes URLs', () => {
    expect(normalizeUrl('launchlist.com')).toBe('https://launchlist.com')
    expect(normalizeUrl('https://launchlist.com/')).toBe('https://launchlist.com')
    expect(normalizeUrl('http://example.com')).toContain('example.com')
  })
})

describe('generateAIDescriptions', () => {
  it('generates drafts about the user\'s product', () => {
    const result = generateAIDescriptions('MyStartup', 'https://mystartup.com', 'Analytics, SaaS')
    expect(result.tagline).toContain('MyStartup')
    expect(result.short.length).toBeGreaterThanOrEqual(20)
    expect(result.long.length).toBeGreaterThan(50)
  })

  it('never copies LaunchList\'s own pitch or invented claims into someone else\'s product', () => {
    for (let i = 0; i < 30; i++) {
      const r = generateAIDescriptions('Acme', 'acme.io', 'Design')
      const all = `${r.tagline} ${r.short} ${r.long}`
      expect(all).not.toMatch(/directories|backlinks|1,200|Trusted by|LaunchList/i)
    }
  })
})

describe('isPaidReturn', () => {
  it('detects the return from checkout', () => {
    expect(isPaidReturn('?paid=true')).toBe(true)
    expect(isPaidReturn('?paid=true&mock=true')).toBe(true)
    expect(isPaidReturn('?paid=false')).toBe(false)
    expect(isPaidReturn('')).toBe(false)
  })
})

describe('slugify', () => {
  it('makes safe file names', () => {
    expect(slugify('My App!')).toBe('my-app')
    expect(slugify('  ../etc/passwd ')).toBe('etc-passwd')
    expect(slugify('')).toBe('launchlist')
  })
})

describe('withProfileDefaults', () => {
  it('fills missing fields from older saved profiles', () => {
    const p = withProfileDefaults({ name: 'Old' } as any)
    expect(p.name).toBe('Old')
    expect(p.longDescription).toBe('')
    expect(withProfileDefaults(null)).toEqual(emptyProfile)
  })
})

describe('buildCopyText', () => {
  it('lists only filled fields and leaves out uploaded (data:) logos', async () => {
    const { buildCopyText } = await import('../components/directory-card')
    const text = buildCopyText(withProfileDefaults({ name: 'Acme', url: 'https://acme.io', logo: 'data:image/png;base64,AAAA' }))
    expect(text).toBe('Name: Acme\nURL: https://acme.io')
  })
})
