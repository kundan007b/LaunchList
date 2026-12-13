// @vitest-environment node
import { describe, it, expect, afterEach, vi } from 'vitest'
import { getConfigWarnings, getPaymentMode, isTestCheckoutAllowed } from '../lib/env-checks.mjs'
import { getSiteUrl, getContactEmail } from '../lib/site'

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); vi.doUnmock('stripe') })

const post = (url: string, body: unknown) => new Request(url, { method: 'POST', body: JSON.stringify(body) })

describe('checkout in production without Stripe', () => {
  it('refuses to unlock for free', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('STRIPE_SECRET_KEY', '')
    vi.stubEnv('ENABLE_TEST_CHECKOUT', '')
    const { POST } = await import('../app/api/checkout/route')
    const res = await POST(post('http://localhost/api/checkout', {}))
    expect(res.status).toBe(503)
    expect((await res.json()).mock).toBeUndefined()
  })

  it('allows test unlocks when ENABLE_TEST_CHECKOUT=true', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('STRIPE_SECRET_KEY', '')
    vi.stubEnv('ENABLE_TEST_CHECKOUT', 'true')
    const { POST } = await import('../app/api/checkout/route')
    const res = await POST(post('http://localhost/api/checkout', {}))
    expect((await res.json()).mock).toBe(true)
  })
})

function mockStripeSession(session: Record<string, unknown>) {
  const retrieve = vi.fn().mockResolvedValue(session)
  vi.doMock('stripe', () => ({ default: class { checkout = { sessions: { retrieve } } } }))
  return retrieve
}

describe('POST /api/checkout/verify', () => {
  it('unlocks in development test mode', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', '')
    vi.stubEnv('NEXT_PUBLIC_STRIPE_PAYMENT_LINK', '')
    const { POST } = await import('../app/api/checkout/verify/route')
    expect((await (await POST(post('http://x', {}))).json()).paid).toBe(true)
  })

  it('does not unlock in production without Stripe', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('STRIPE_SECRET_KEY', '')
    vi.stubEnv('NEXT_PUBLIC_STRIPE_PAYMENT_LINK', '')
    vi.stubEnv('ENABLE_TEST_CHECKOUT', '')
    const { POST } = await import('../app/api/checkout/verify/route')
    const res = await POST(post('http://x', {}))
    expect(res.status).toBe(503)
    expect((await res.json()).paid).toBe(false)
  })

  it('needs a real session id when Stripe is set up (a hand-typed ?paid=true is not enough)', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_x')
    const retrieve = mockStripeSession({})
    const { POST } = await import('../app/api/checkout/verify/route')
    const res = await POST(post('http://x', { sessionId: '' }))
    expect(res.status).toBe(400)
    expect(retrieve).not.toHaveBeenCalled()
  })

  it('confirms a paid session for our price', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_x')
    vi.stubEnv('STRIPE_PRICE_ID', 'price_69')
    mockStripeSession({ status: 'complete', payment_status: 'paid', line_items: { data: [{ price: { id: 'price_69' } }] } })
    const { POST } = await import('../app/api/checkout/verify/route')
    const res = await POST(post('http://x', { sessionId: 'cs_test_abc123' }))
    expect(res.status).toBe(200)
    expect((await res.json()).paid).toBe(true)
  })

  it('rejects an unpaid session or one for another product', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_x')
    vi.stubEnv('STRIPE_PRICE_ID', 'price_69')
    mockStripeSession({ status: 'open', payment_status: 'unpaid', line_items: { data: [{ price: { id: 'price_69' } }] } })
    let { POST } = await import('../app/api/checkout/verify/route')
    expect((await (await POST(post('http://x', { sessionId: 'cs_test_abc123' }))).json()).paid).toBe(false)

    vi.resetModules()
    mockStripeSession({ status: 'complete', payment_status: 'paid', line_items: { data: [{ price: { id: 'price_other' } }] } })
    ;({ POST } = await import('../app/api/checkout/verify/route'))
    const res = await POST(post('http://x', { sessionId: 'cs_test_abc123' }))
    expect(res.status).toBe(402)
  })
})

describe('GET /api/health', () => {
  it('reports the mode and warnings without exposing keys', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_secretvalue')
    vi.stubEnv('STRIPE_PRICE_ID', '')
    const { GET } = await import('../app/api/health/route')
    const res = await GET()
    const text = await res.clone().text()
    const data = await res.json()
    expect(data.ok).toBe(true)
    expect(data.payments).toBe('checkout')
    expect(data.warnings.join(' ')).toMatch(/STRIPE_PRICE_ID/)
    expect(text).not.toContain('secretvalue')
  })
})

describe('config checks', () => {
  it('picks the payment mode', () => {
    expect(getPaymentMode({})).toBe('test')
    expect(getPaymentMode({ STRIPE_SECRET_KEY: 'sk_live_x' })).toBe('checkout')
    expect(getPaymentMode({ NEXT_PUBLIC_STRIPE_PAYMENT_LINK: 'https://buy.stripe.com/x' })).toBe('payment-link')
  })
  it('only allows test unlocks outside production unless switched on', () => {
    expect(isTestCheckoutAllowed({ NODE_ENV: 'development' })).toBe(true)
    expect(isTestCheckoutAllowed({ NODE_ENV: 'production' })).toBe(false)
    expect(isTestCheckoutAllowed({ NODE_ENV: 'production', ENABLE_TEST_CHECKOUT: 'true' })).toBe(true)
  })
  it('warns about the usual launch mistakes and is quiet when all is set', () => {
    const w = getConfigWarnings({ NODE_ENV: 'production', STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_PRICE_ID: 'prod_123' }).join('\n')
    expect(w).toMatch(/NEXT_PUBLIC_SITE_URL/)
    expect(w).toMatch(/price_/)
    expect(w).toMatch(/STRIPE_WEBHOOK_SECRET/)
    expect(w).toMatch(/test mode/)
    expect(w).toMatch(/NEXT_PUBLIC_CONTACT_EMAIL/)
    expect(getConfigWarnings({
      NODE_ENV: 'production', NEXT_PUBLIC_SITE_URL: 'https://example.com', STRIPE_SECRET_KEY: 'sk_live_x',
      STRIPE_PRICE_ID: 'price_1', STRIPE_WEBHOOK_SECRET: 'whsec_1', NEXT_PUBLIC_CONTACT_EMAIL: 'hi@example.com',
    })).toEqual([])
  })
})

describe('site settings', () => {
  it('uses NEXT_PUBLIC_SITE_URL, then Vercel, then localhost', () => {
    expect(getSiteUrl({ NEXT_PUBLIC_SITE_URL: 'https://example.com/' })).toBe('https://example.com')
    expect(getSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'my-app.vercel.app' })).toBe('https://my-app.vercel.app')
    expect(getSiteUrl({})).toBe('http://localhost:3000')
  })
  it('only shows a valid contact email', () => {
    expect(getContactEmail({ NEXT_PUBLIC_CONTACT_EMAIL: 'help@example.com' })).toBe('help@example.com')
    expect(getContactEmail({ NEXT_PUBLIC_CONTACT_EMAIL: 'nope' })).toBe('')
  })
})

describe('sitemap and robots', () => {
  it('lists public pages only', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://example.com')
    const sitemap = (await import('../app/sitemap')).default()
    const urls = sitemap.map(e => e.url)
    expect(urls).toContain('https://example.com/')
    expect(urls).toContain('https://example.com/how-to/product-hunt')
    expect(urls.some(u => u.includes('/dashboard') || u.includes('/auth'))).toBe(false)
    const robots = (await import('../app/robots')).default()
    expect(robots.sitemap).toBe('https://example.com/sitemap.xml')
  })
})
