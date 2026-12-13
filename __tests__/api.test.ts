// @vitest-environment node
import { describe, it, expect, afterEach, vi } from 'vitest'

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules() })

describe('POST /api/checkout', () => {
  it('returns test mode without Stripe keys', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', '')
    const { POST } = await import('../app/api/checkout/route')
    const res = await POST(new Request('http://localhost/api/checkout', { method: 'POST', body: '{}' }))
    expect(res.status).toBe(200)
    expect((await res.json()).mock).toBe(true)
  })

  it('explains a missing price ID instead of calling Stripe with a fake one', async () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_x')
    vi.stubEnv('STRIPE_PRICE_ID', '')
    const { POST } = await import('../app/api/checkout/route')
    const res = await POST(new Request('http://localhost/api/checkout', { method: 'POST', body: JSON.stringify({ priceId: 'price_cheap' }) }))
    expect(res.status).toBe(500)
    expect((await res.json()).error).toMatch(/STRIPE_PRICE_ID/)
  })
})

describe('POST /api/webhook/stripe', () => {
  it('rejects unsigned requests when a webhook secret is set', async () => {
    vi.stubEnv('STRIPE_WEBHOOK_SECRET', 'whsec_x')
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_x')
    const { POST } = await import('../app/api/webhook/stripe/route')
    const res = await POST(new Request('http://localhost/api/webhook/stripe', { method: 'POST', body: '{"type":"checkout.session.completed"}' }))
    expect(res.status).toBe(400)
  })

  it('rejects a bad signature', async () => {
    vi.stubEnv('STRIPE_WEBHOOK_SECRET', 'whsec_x')
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_x')
    const { POST } = await import('../app/api/webhook/stripe/route')
    const res = await POST(new Request('http://localhost/api/webhook/stripe', { method: 'POST', headers: { 'stripe-signature': 't=1,v1=bad' }, body: '{}' }))
    expect(res.status).toBe(400)
  })

  it('accepts JSON in test mode and returns 400 for invalid JSON', async () => {
    vi.stubEnv('STRIPE_WEBHOOK_SECRET', '')
    const { POST } = await import('../app/api/webhook/stripe/route')
    const ok = await POST(new Request('http://localhost/x', { method: 'POST', body: '{"type":"ping"}' }))
    expect(ok.status).toBe(200)
    const bad = await POST(new Request('http://localhost/x', { method: 'POST', body: 'not json' }))
    expect(bad.status).toBe(400)
  })
})
