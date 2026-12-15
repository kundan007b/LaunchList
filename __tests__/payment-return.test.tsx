import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot } from 'react-dom/client'
import DashboardPage from '../app/dashboard/page'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
Element.prototype.scrollIntoView = vi.fn()
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }))

const savedProfile = { name: 'Acme', url: 'https://acme.io', tagline: 'Fast stuff', description: 'Acme makes analytics simple for small teams.' }

async function renderPage() {
  const div = document.createElement('div')
  document.body.appendChild(div)
  await act(async () => { createRoot(div).render(<DashboardPage />) })
  await act(async () => { await new Promise(r => setTimeout(r, 0)) })
  return div
}

beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = ''
  localStorage.setItem('launchlist_profile', JSON.stringify(savedProfile))
})
afterEach(() => { vi.unstubAllGlobals(); window.history.replaceState(null, '', '/') })

describe('Return from Stripe', () => {
  it('unlocks only after the server confirms the payment', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ paid: true }) })
    vi.stubGlobal('fetch', fetchMock)
    window.history.replaceState(null, '', '/dashboard?paid=true&session_id=cs_test_abc')
    const c = await renderPage()
    expect(fetchMock).toHaveBeenCalledWith('/api/checkout/verify', expect.objectContaining({ body: JSON.stringify({ sessionId: 'cs_test_abc' }) }))
    expect(localStorage.getItem('launchlist_paid')).toBe('true')
    expect(c.textContent).toContain('Payment received')
    expect(window.location.search).toBe('')
    expect(Array.from(c.querySelectorAll('button')).some(b => b.textContent?.includes('Unlock $69'))).toBe(false)
  })

  it('stays locked and explains when the payment cannot be confirmed', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 400, json: async () => ({ paid: false, error: 'Missing or invalid checkout session.' }) }))
    window.history.replaceState(null, '', '/dashboard?paid=true')
    const c = await renderPage()
    expect(localStorage.getItem('launchlist_paid')).not.toBe('true')
    expect(c.textContent).toContain('could not confirm your payment')
  })
})
