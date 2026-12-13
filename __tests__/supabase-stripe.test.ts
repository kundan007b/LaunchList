import { describe, it, expect, vi } from 'vitest'
import { isSupabaseConfigured } from '../lib/supabase'
import { startCheckout } from '../lib/stripe'

describe('isSupabaseConfigured', () => {
  it('is off when keys are missing or still placeholders', () => {
    expect(isSupabaseConfigured('', '')).toBe(false)
    expect(isSupabaseConfigured('https://abc.supabase.co', '')).toBe(false)
    expect(isSupabaseConfigured('https://your-project.supabase.co', 'real')).toBe(false)
    expect(isSupabaseConfigured('https://abc.supabase.co', 'your-anon-key')).toBe(false)
    expect(isSupabaseConfigured('not a url', 'key')).toBe(false)
  })
  it('is on with real-looking keys', () => {
    expect(isSupabaseConfigured('https://abc.supabase.co', 'eyJhbGciOi')).toBe(true)
  })
})

const fakeFetch = (status: number, body: unknown) =>
  vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body }) as unknown as typeof fetch

describe('startCheckout', () => {
  it('uses test mode when the server has no Stripe keys', async () => {
    expect(await startCheckout(fakeFetch(200, { mock: true }))).toEqual({ kind: 'test-mode' })
  })
  it('redirects to the Stripe page', async () => {
    expect(await startCheckout(fakeFetch(200, { url: 'https://checkout.stripe.com/c/pay/x' }))).toEqual({ kind: 'redirect', url: 'https://checkout.stripe.com/c/pay/x' })
  })
  it('shows the server error message', async () => {
    const r = await startCheckout(fakeFetch(500, { error: 'STRIPE_PRICE_ID is missing' }))
    expect(r).toEqual({ kind: 'error', message: 'STRIPE_PRICE_ID is missing' })
  })
  it('handles a network failure', async () => {
    const r = await startCheckout(vi.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch)
    expect(r.kind).toBe('error')
  })
})
