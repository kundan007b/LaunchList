import { describe, it, expect } from 'vitest'
import { directories, totalDirectories } from '../lib/directories'

const PROFILE_FIELDS = new Set(['name', 'url', 'tagline', 'description', 'longDescription'])

describe('directory database', () => {
  it('has 100+ directories with unique ids', () => {
    expect(totalDirectories).toBeGreaterThanOrEqual(100)
    const ids = directories.map(d => d.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has valid https submit URLs and sane DA values', () => {
    for (const d of directories) {
      expect(() => new URL(d.submitUrl), d.id).not.toThrow()
      expect(new URL(d.submitUrl).protocol, d.id).toBe('https:')
      expect(d.da, d.id).toBeGreaterThanOrEqual(0)
      expect(d.da, d.id).toBeLessThanOrEqual(100)
    }
  })

  it('gives every 1-Click directory a mapping that uses real profile fields', () => {
    for (const d of directories.filter(d => d.type === 'prefill')) {
      expect(d.paramMapping, d.id).toBeTruthy()
      for (const key of Object.keys(d.paramMapping!)) expect(PROFILE_FIELDS.has(key), `${d.id}: ${key}`).toBe(true)
    }
  })
})
