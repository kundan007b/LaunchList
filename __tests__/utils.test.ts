import { describe, it, expect } from 'vitest'
import { generatePrefillUrl, isValidUrl, normalizeUrl, generateAIDescriptions } from '../lib/utils'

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
  it('generates mock AI descriptions', () => {
    const result = generateAIDescriptions('MyStartup', 'https://mystartup.com')
    expect(result.tagline).toContain('MyStartup')
    expect(result.short.length).toBeGreaterThan(20)
    expect(result.long.length).toBeGreaterThan(50)
  })
})
