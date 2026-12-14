// @vitest-environment node
import { describe, it, expect, vi } from 'vitest'
import { checkSubmitPage, checkDirectories, formatHealthReport } from '../lib/directory-health'

const dir = { id: 'x', name: 'X Dir', submitUrl: 'https://x.com/submit' }

describe('directory health check (network mocked)', () => {
  it('reports OK, dead, blocked and errors', async () => {
    const at = (status: number) => checkSubmitPage(dir, (async () => new Response('', { status })) as any)
    expect((await at(200)).status).toBe('ok')
    expect((await at(404)).status).toBe('dead')
    expect((await at(403)).status).toBe('blocked')
    expect((await at(500)).status).toBe('error')
  })

  it('follows same-site redirects and flags moves to another site', async () => {
    const same = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 301, headers: { location: '/new-submit' } }))
      .mockResolvedValueOnce(new Response('', { status: 200 }))
    expect(await checkSubmitPage(dir, same as any)).toMatchObject({ status: 'moved', location: 'https://x.com/new-submit' })
    const away = vi.fn().mockResolvedValue(new Response(null, { status: 302, headers: { location: 'https://parked.example/' } }))
    expect(await checkSubmitPage(dir, away as any)).toMatchObject({ status: 'moved', location: 'https://parked.example/' })
  })

  it('reports timeouts and connection errors', async () => {
    const r = await checkSubmitPage(dir, (async () => { throw Object.assign(new TypeError('fetch failed'), { cause: { code: 'ENOTFOUND' } }) }) as any)
    expect(r).toMatchObject({ status: 'error' })
    expect(r.note).toContain('ENOTFOUND')
  })

  it('checks a list and writes a report with problems first', async () => {
    const dirs = [dir, { id: 'y', name: 'Y Dir', submitUrl: 'https://y.com/add' }]
    const results = await checkDirectories(dirs, (async (u: string) => new Response('', { status: u.includes('y.com') ? 410 : 200 })) as any)
    const report = formatHealthReport(results, new Date('2026-12-14T00:00:00Z'))
    expect(report).toContain('# Directory check, 2026-12-14')
    expect(report).toContain('2 directories: 1 OK')
    expect(report).toContain('| Y Dir (`y`) | dead | 410 |')
    expect(report).not.toContain('X Dir')
  })
})
