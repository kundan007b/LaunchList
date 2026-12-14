import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot } from 'react-dom/client'
import { DashboardView } from '../components/dashboard'
import { directories } from '../lib/directories'
import { withProfileDefaults } from '../lib/utils'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
Element.prototype.scrollIntoView = vi.fn()

const profile = withProfileDefaults({ name: 'Acme', url: 'https://acme.io', tagline: 'Fast stuff', description: 'Acme makes analytics simple.' })
const first = directories[0]
const listing = `${first.url}/products/acme`
const tick = () => act(async () => { await new Promise(r => setTimeout(r, 0)) })

async function render() {
  const div = document.createElement('div')
  document.body.appendChild(div)
  await act(async () => { createRoot(div).render(<DashboardView profile={profile} />) })
  await tick()
  return div
}
const button = (c: HTMLElement, text: string) => Array.from(c.querySelectorAll('button')).find(b => b.textContent?.includes(text) || b.getAttribute('aria-label')?.includes(text)) as HTMLButtonElement
async function typeListing(c: HTMLElement, name: string, value: string) {
  const input = c.querySelector(`input[aria-label="Listing URL for ${name}"]`) as HTMLInputElement
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await act(async () => { input.dispatchEvent(new FocusEvent('focusout', { bubbles: true })) })
  await tick()
}
function mockChecker(status: 'live' | 'missing' = 'live') {
  const fetchMock = vi.fn(async (_url: string, init: any) => {
    const { items } = JSON.parse(init.body)
    return new Response(JSON.stringify({ results: Object.fromEntries(items.map((i: any) => [i.directoryId, {
      status, dofollow: status === 'live', rel: [], message: status === 'live' ? 'Live dofollow link to your site.' : 'No link yet.', checkedAt: new Date().toISOString(),
    }])) }))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

beforeEach(() => { localStorage.clear(); document.body.innerHTML = '' })
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('backlink tracking on the dashboard', () => {
  it('only shows the listing field once a card is Submitted', async () => {
    const c = await render()
    expect(c.querySelector(`input[aria-label="Listing URL for ${first.name}"]`)).toBeNull()
    localStorage.setItem('launchlist_statuses', JSON.stringify({ [first.id]: 'submitted' }))
    document.body.innerHTML = ''
    const c2 = await render()
    expect(c2.querySelector(`input[aria-label="Listing URL for ${first.name}"]`)).toBeTruthy()
  })

  it('checks a pasted listing address at once and moves the card to Approved when the link is live', async () => {
    localStorage.setItem('launchlist_statuses', JSON.stringify({ [first.id]: 'submitted' }))
    const fetchMock = mockChecker('live')
    const c = await render()
    await typeListing(c, first.name, listing)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as any
    expect(url).toBe('/api/backlinks/check')
    expect(JSON.parse(init.body)).toEqual({ siteUrl: 'https://acme.io', items: [{ directoryId: first.id, listingUrl: listing }] })
    expect(JSON.parse(localStorage.getItem('launchlist_statuses')!)[first.id]).toBe('approved')
    const tracking = JSON.parse(localStorage.getItem('launchlist_tracking')!)
    expect(tracking[first.id]).toMatchObject({ listingUrl: listing, backlink: { status: 'live' } })
    expect(c.textContent).toContain('Live · dofollow')
    expect(c.textContent).toContain(`Moved to Approved: ${first.name}`)
  })

  it('refuses an address on another site without calling the checker', async () => {
    localStorage.setItem('launchlist_statuses', JSON.stringify({ [first.id]: 'submitted' }))
    const fetchMock = mockChecker()
    const c = await render()
    await typeListing(c, first.name, 'https://evil.example/acme')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(c.querySelector('[role="alert"]')?.textContent).toMatch(/Use the address of your listing/)
  })

  it('re-checks stale listings by itself when the dashboard opens, quietly when nothing changed', async () => {
    localStorage.setItem('launchlist_statuses', JSON.stringify({ [first.id]: 'submitted' }))
    localStorage.setItem('launchlist_tracking', JSON.stringify({ [first.id]: { submittedAt: '2026-01-01T00:00:00Z', listingUrl: listing, backlink: { status: 'missing', dofollow: false, rel: [], message: 'No link yet.', checkedAt: '2026-01-01T00:00:00Z' } } }))
    const fetchMock = mockChecker('missing')
    const c = await render()
    await tick()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(c.textContent).not.toContain('Checked 1 listing')
    expect(c.textContent).toContain('Needs attention')
  })

  it('shows follow-ups for old submissions and offers the report and reminders', async () => {
    localStorage.setItem('launchlist_statuses', JSON.stringify({ [first.id]: 'submitted' }))
    localStorage.setItem('launchlist_tracking', JSON.stringify({ [first.id]: { submittedAt: new Date(Date.now() - 20 * 86400000).toISOString() } }))
    const c = await render()
    expect(c.textContent).toContain(`${first.name}: submitted 20 days ago`)
    const created: Blob[] = []
    ;(URL as any).createObjectURL = vi.fn((b: Blob) => { created.push(b); return 'blob:x' })
    ;(URL as any).revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    act(() => { button(c, 'Report (CSV)').click() })
    act(() => { button(c, 'Follow-up reminders').click() })
    expect(click).toHaveBeenCalledTimes(2)
    expect(await created[0].text()).toContain(first.name)
    expect(await created[1].text()).toContain('BEGIN:VCALENDAR')
    expect(c.textContent).toContain('Downloaded 1 follow-up reminder')
  })

  it('after Bulk Open, marks every opened directory Submitted in one click', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => ({} as Window))
    const c = await render()
    act(() => { button(c, 'Bulk Open').click() })
    const opened = open.mock.calls.length
    expect(opened).toBeGreaterThan(0)
    act(() => { button(c, `Mark these ${opened} Submitted`).click() })
    const statuses = JSON.parse(localStorage.getItem('launchlist_statuses')!)
    expect(Object.values(statuses).filter(s => s === 'submitted')).toHaveLength(opened)
    const tracking = JSON.parse(localStorage.getItem('launchlist_tracking')!)
    for (const id of Object.keys(statuses)) expect(tracking[id].submittedAt).toBeTruthy()
    expect(c.textContent).toContain(`Marked ${opened} as Submitted`)
  })

  it('exports listing addresses and checks in the backup', async () => {
    localStorage.setItem('launchlist_statuses', JSON.stringify({ [first.id]: 'approved' }))
    localStorage.setItem('launchlist_tracking', JSON.stringify({ [first.id]: { listingUrl: listing } }))
    mockChecker()
    const c = await render()
    let blob: Blob | undefined
    ;(URL as any).createObjectURL = vi.fn((b: Blob) => { blob = b; return 'blob:x' })
    ;(URL as any).revokeObjectURL = vi.fn()
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    act(() => { button(c, 'Export Progress').click() })
    const data = JSON.parse(await blob!.text())
    expect(data.tracking[first.id].listingUrl).toBe(listing)
  })
})
