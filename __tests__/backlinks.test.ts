// @vitest-environment node
import { describe, it, expect, afterEach, vi } from 'vitest'
import { analyzeListingPage, findBacklinks, validateListingUrl, checkListing, allowedListingHosts, hostMatches, registrableHost, readMetaRobots, mapWithConcurrency } from '../lib/backlinks'
import { directories } from '../lib/directories'

const page = 'https://betalist.com/startups/acme'
const html = (body: string, head = '') => `<!doctype html><html><head>${head}</head><body>${body}</body></html>`
const now = new Date('2026-12-14T10:00:00Z')

describe('finding links to your site', () => {
  it('finds direct links, subdomains and relative-free hrefs, and ignores look-alike domains', () => {
    const links = findBacklinks(html(`
      <a href="https://acme.io">Acme</a>
      <a href='https://app.acme.io/signup'>Sign <b>up</b></a>
      <a href=https://acme.io.evil.com>fake</a>
      <a href="https://notacme.io">other</a>
      <a href="mailto:hi@acme.io">mail</a>`), 'https://www.acme.io', page)
    expect(links.map(l => l.href)).toEqual(['https://acme.io/', 'https://app.acme.io/signup'])
    expect(links[1].anchorText).toBe('Sign up')
  })

  it('ignores links in comments, scripts and templates', () => {
    const links = findBacklinks(html(`<!-- <a href="https://acme.io">x</a> --><script>var a='<a href="https://acme.io">y</a>'</script><template><a href="https://acme.io">z</a></template>`), 'acme.io', page)
    expect(links).toEqual([])
  })

  it('spots links that go through the directory redirect', () => {
    const links = findBacklinks(html(`<a href="/out?url=https%3A%2F%2Facme.io%2F&amp;src=list">Visit</a>`), 'acme.io', page)
    expect(links).toHaveLength(1)
    expect(links[0].indirect).toBe(true)
  })

  it('reads rel values, decodes entities and keeps the first of duplicate attributes', () => {
    const [link] = findBacklinks(html(`<a REL="NoFollow UGC" href="https://acme.io/?a=1&amp;b=2" href="https://x.com">Acme &amp; Co</a>`), 'acme.io', page)
    expect(link.rel).toEqual(['nofollow', 'ugc'])
    expect(link.href).toBe('https://acme.io/?a=1&b=2')
    expect(link.anchorText).toBe('Acme & Co')
  })
})

describe('analyzeListingPage', () => {
  const analyze = (h: string, robotsHeader?: string) => analyzeListingPage(h, { siteUrl: 'acme.io', pageUrl: page, httpStatus: 200, robotsHeader, now })

  it('reports a live dofollow link, preferring it over nofollow ones', () => {
    const r = analyze(html(`<a rel="nofollow" href="https://acme.io">a</a><a href="https://acme.io/pricing">b</a>`))
    expect(r).toMatchObject({ status: 'live', dofollow: true, href: 'https://acme.io/pricing', checkedAt: now.toISOString() })
  })

  it('reports nofollow, ugc and sponsored links as live but not dofollow', () => {
    for (const rel of ['nofollow', 'ugc', 'sponsored']) {
      const r = analyze(html(`<a rel="${rel}" href="https://acme.io">a</a>`))
      expect(r.status).toBe('live')
      expect(r.dofollow).toBe(false)
      expect(r.message).toContain(rel)
    }
  })

  it('treats a page-level nofollow (meta or header) as not dofollow', () => {
    expect(analyze(html(`<a href="https://acme.io">a</a>`, `<meta name="robots" content="noindex, nofollow">`))).toMatchObject({ status: 'live', dofollow: false, pageNoindex: true })
    expect(analyze(html(`<a href="https://acme.io">a</a>`), 'nofollow').dofollow).toBe(false)
    expect(readMetaRobots(`<meta content="none" name="googlebot">`)).toEqual({ nofollow: true, noindex: true })
  })

  it('reports a redirect-only link as live but not dofollow', () => {
    const r = analyze(html(`<a href="https://betalist.com/visit?to=https://acme.io">go</a>`))
    expect(r).toMatchObject({ status: 'live', dofollow: false, indirect: true })
  })

  it('reports missing when the page has no link', () => {
    expect(analyze(html(`<p>acme.io is great</p>`))).toMatchObject({ status: 'missing', dofollow: false })
  })
})

describe('validateListingUrl', () => {
  const hosts = ['betalist.com']
  it('accepts the directory site and its subdomains, adding https and dropping the fragment', () => {
    expect(validateListingUrl('betalist.com/startups/acme#top', hosts)).toEqual({ ok: true, url: 'https://betalist.com/startups/acme' })
    expect(validateListingUrl('https://www.betalist.com/x', hosts).ok).toBe(true)
  })
  it('refuses other sites, private addresses, ports, credentials and other schemes', () => {
    for (const bad of ['https://evilbetalist.com/x', 'https://betalist.com.evil.io/', 'http://127.0.0.1/', 'http://localhost/', 'https://betalist.com:8443/', 'https://user:pw@betalist.com/', 'ftp://betalist.com/', 'javascript:alert(1)', '', '   ']) {
      expect(validateListingUrl(bad, hosts).ok, bad).toBe(false)
    }
  })
  it('uses the directory url and submit url as allowed hosts', () => {
    expect(allowedListingHosts({ url: 'https://www.producthunt.com', submitUrl: 'https://www.producthunt.com/posts/new' })).toEqual(['producthunt.com'])
    expect(allowedListingHosts({ url: 'https://dev.to', submitUrl: 'https://dev.to/new' })).toEqual(['dev.to'])
  })
  it('every directory has at least one allowed host', () => {
    for (const d of directories) expect(allowedListingHosts(d).length, d.id).toBeGreaterThan(0)
  })
  it('host helpers', () => {
    expect(registrableHost('WWW.Acme.io/path')).toBe('acme.io')
    expect(registrableHost('not a url')).toBe('')
    expect(hostMatches('blog.acme.io', 'acme.io')).toBe(true)
    expect(hostMatches('xacme.io', 'acme.io')).toBe(false)
  })
})

function response(body: string, init: ResponseInit & { headers?: Record<string, string> } = {}) {
  return new Response(body, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', ...(init.headers || {}) }, ...init })
}

describe('checkListing (network mocked)', () => {
  const hosts = ['betalist.com']

  it('fetches the page without following redirects automatically and finds the link', async () => {
    const fetchImpl = vi.fn(async () => response(html(`<a href="https://acme.io">Acme</a>`)))
    const r = await checkListing(page, 'https://acme.io', hosts, { fetchImpl: fetchImpl as any, now })
    expect(r).toMatchObject({ status: 'live', dofollow: true, httpStatus: 200 })
    const [url, init] = fetchImpl.mock.calls[0] as any
    expect(url).toBe(page)
    expect(init.redirect).toBe('manual')
    expect(init.method).toBe('GET')
  })

  it('follows redirects on the directory site, but stops at a redirect to another site', async () => {
    const onSite = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 301, headers: { location: '/p/acme' } }))
      .mockResolvedValueOnce(response(html(`<a href="https://acme.io">Acme</a>`)))
    expect((await checkListing(page, 'acme.io', hosts, { fetchImpl: onSite as any })).status).toBe('live')
    expect(onSite.mock.calls[1][0]).toBe('https://betalist.com/p/acme')

    const offSite = vi.fn().mockResolvedValue(new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/latest' } }))
    const r = await checkListing(page, 'acme.io', hosts, { fetchImpl: offSite as any })
    expect(r.status).toBe('missing')
    expect(offSite).toHaveBeenCalledTimes(1)
  })

  it('gives up after too many redirects', async () => {
    const loop = vi.fn().mockResolvedValue(new Response(null, { status: 302, headers: { location: page } }))
    const r = await checkListing(page, 'acme.io', hosts, { fetchImpl: loop as any, maxRedirects: 2 })
    expect(r.status).toBe('unreachable')
    expect(loop).toHaveBeenCalledTimes(3)
  })

  it('maps 404 to missing and 403/429/500 to check-by-hand', async () => {
    const at = (status: number) => checkListing(page, 'acme.io', hosts, { fetchImpl: (async () => response('x', { status })) as any })
    expect((await at(404)).status).toBe('missing')
    expect((await at(410)).status).toBe('missing')
    for (const s of [403, 429, 500]) expect((await at(s)).status).toBe('unreachable')
  })

  it('reports timeouts and network errors as unreachable', async () => {
    const hang = (_: string, init: any) => new Promise<Response>((_, reject) => {
      init.signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })))
    })
    const r = await checkListing(page, 'acme.io', hosts, { fetchImpl: hang as any, timeoutMs: 20 })
    expect(r.status).toBe('unreachable')
    expect(r.message).toMatch(/too long/)
    const down = await checkListing(page, 'acme.io', hosts, { fetchImpl: (async () => { throw new TypeError('fetch failed') }) as any })
    expect(down.status).toBe('unreachable')
  })

  it('refuses non-HTML responses and bad input without fetching', async () => {
    const pdf = await checkListing(page, 'acme.io', hosts, { fetchImpl: (async () => response('%PDF', { headers: { 'content-type': 'application/pdf' } })) as any })
    expect(pdf.status).toBe('unreachable')
    const fetchImpl = vi.fn()
    expect((await checkListing('https://evil.com/', 'acme.io', hosts, { fetchImpl: fetchImpl as any })).status).toBe('invalid')
    expect((await checkListing(page, '', hosts, { fetchImpl: fetchImpl as any })).status).toBe('invalid')
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('reads at most maxBytes of the page', async () => {
    const big = 'x'.repeat(5000) + '<a href="https://acme.io">late</a>'
    const r = await checkListing(page, 'acme.io', hosts, { fetchImpl: (async () => response(big)) as any, maxBytes: 1000 })
    expect(r.status).toBe('missing')
  })
})

describe('mapWithConcurrency', () => {
  it('keeps order and never runs more than the limit at once', async () => {
    let running = 0, peak = 0
    const out = await mapWithConcurrency([5, 1, 3, 2, 4], 2, async n => {
      running++; peak = Math.max(peak, running)
      await new Promise(r => setTimeout(r, n))
      running--
      return n * 10
    })
    expect(out).toEqual([50, 10, 30, 20, 40])
    expect(peak).toBe(2)
  })
})

describe('POST /api/backlinks/check', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules() })
  const post = async (body: unknown, headers: Record<string, string> = {}) => {
    const { POST } = await import('../app/api/backlinks/check/route')
    return POST(new Request('http://localhost/api/backlinks/check', { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) }))
  }

  it('checks known directories only, on their own site, and never sends anything but GET', async () => {
    const fetchMock = vi.fn(async () => response(html(`<a href="https://acme.io">Acme</a>`)))
    vi.stubGlobal('fetch', fetchMock)
    const res = await post({ siteUrl: 'https://acme.io', items: [
      { directoryId: 'betalist', listingUrl: 'https://betalist.com/startups/acme' },
      { directoryId: 'hacker-news', listingUrl: 'http://127.0.0.1/admin' },
      { directoryId: 'not-a-directory', listingUrl: 'https://betalist.com/x' },
      { directoryId: 'betalist', listingUrl: 'https://betalist.com/dupe' },
    ] })
    expect(res.status).toBe(200)
    const { results } = await res.json()
    expect(Object.keys(results).sort()).toEqual(['betalist', 'hacker-news'])
    expect(results.betalist).toMatchObject({ status: 'live', dofollow: true })
    expect(results['hacker-news'].status).toBe('invalid')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect((fetchMock.mock.calls[0] as any)[1].method).toBe('GET')
  })

  it('explains bad requests', async () => {
    expect((await post('nope')).status).toBe(400)
    expect((await post({ siteUrl: '', items: [] })).status).toBe(400)
    const tooMany = Array.from({ length: 21 }, (_, i) => ({ directoryId: directories[i].id, listingUrl: directories[i].url }))
    const res = await post({ siteUrl: 'acme.io', items: tooMany })
    expect(res.status).toBe(400)
    expect((await res.json()).error).toMatch(/at most 20/)
  })

  it('limits how many pages one visitor can check', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => response('<p>none</p>')))
    const { POST } = await import('../app/api/backlinks/check/route')
    const items = directories.slice(0, 20).map(d => ({ directoryId: d.id, listingUrl: d.url }))
    const call = () => POST(new Request('http://localhost/x', { method: 'POST', headers: { 'x-forwarded-for': '203.0.113.9' }, body: JSON.stringify({ siteUrl: 'acme.io', items }) }))
    for (let i = 0; i < 6; i++) expect((await call()).status).toBe(200)
    const limited = await call()
    expect(limited.status).toBe(429)
    expect(limited.headers.get('retry-after')).toBe('600')
  })
})
