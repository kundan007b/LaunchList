import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot } from 'react-dom/client'
import { DashboardView } from '../components/dashboard'
import DashboardPage from '../app/dashboard/page'
import { directories } from '../lib/directories'
import { withProfileDefaults, FREE_DIRECTORY_LIMIT } from '../lib/utils'
import { parseBackup } from '../lib/backup'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
Element.prototype.scrollIntoView = vi.fn()
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }))

const profile = withProfileDefaults({ name: 'Acme', url: 'https://acme.io', tagline: 'Fast stuff', description: 'Acme makes analytics simple for small teams.' })

async function render(el: React.ReactElement) {
  const div = document.createElement('div')
  document.body.appendChild(div)
  await act(async () => { createRoot(div).render(el) })
  await act(async () => { await new Promise(r => setTimeout(r, 0)) })
  return div
}
const button = (c: HTMLElement, text: string) => Array.from(c.querySelectorAll('button')).find(b => b.textContent?.includes(text) || b.getAttribute('aria-label')?.includes(text)) as HTMLButtonElement
function setStatus(c: HTMLElement, name: string, value: string) {
  const el = c.querySelector(`select[aria-label="Status for ${name}"]`) as HTMLSelectElement
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')!.set!.call(el, value)
    el.dispatchEvent(new Event('change', { bubbles: true }))
  })
}

beforeEach(() => { localStorage.clear(); document.body.innerHTML = '' })
afterEach(() => { vi.restoreAllMocks(); window.history.replaceState(null, '', '/') })

describe('Next up hint', () => {
  it('points at the first free directory still to do, and moves on after it is submitted', async () => {
    const c = await render(<DashboardView profile={profile} />)
    expect(c.textContent).toContain(`Next up: ${directories[0].name}`)
    setStatus(c, directories[0].name, 'submitted')
    expect(c.textContent).toContain(`Next up: ${directories[1].name}`)
  })

  it('offers to unlock once every free directory is handled', async () => {
    localStorage.setItem('launchlist_statuses', JSON.stringify(Object.fromEntries(directories.slice(0, FREE_DIRECTORY_LIMIT).map(d => [d.id, 'submitted']))))
    const c = await render(<DashboardView profile={profile} />)
    expect(c.textContent).toContain(`handled all ${FREE_DIRECTORY_LIMIT} free directories`)
    act(() => { button(c, 'Unlock the other').click() })
    expect(c.querySelector('[role="dialog"]')).toBeTruthy()
  })

  it('"Show me" focuses the card', async () => {
    const c = await render(<DashboardView profile={profile} />)
    await act(async () => { button(c, 'Show me').click(); await new Promise(r => setTimeout(r, 0)) })
    expect(document.activeElement?.id).toBe(`dir-${directories[0].id}`)
  })
})

describe('Saving feedback and help', () => {
  it('confirms that a status change was saved', async () => {
    const c = await render(<DashboardView profile={profile} />)
    expect(c.textContent).not.toContain('✓ Saved in this browser')
    setStatus(c, directories[0].name, 'submitted')
    expect(c.textContent).toContain('✓ Saved in this browser')
  })

  it('shows the how-to guide until it is hidden, and remembers that', async () => {
    let c = await render(<DashboardView profile={profile} />)
    expect(c.textContent).toContain('How to use this dashboard')
    act(() => { button(c, 'Hide the how-to guide').click() })
    expect(c.textContent).not.toContain('Set the card to Submitted')
    document.body.innerHTML = ''
    c = await render(<DashboardView profile={profile} />)
    expect(c.textContent).toContain('Show how to use this dashboard')
  })
})

describe('Import backup', () => {
  const pickFile = async (c: HTMLElement, content: string) => {
    const input = c.querySelector('input[type="file"]') as HTMLInputElement
    const file = new File([content], 'backup.json', { type: 'application/json' })
    Object.defineProperty(input, 'files', { value: [file], configurable: true })
    await act(async () => { input.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 10)) })
  }

  it('restores profile and progress from an exported file', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const onProfileChange = vi.fn()
    const c = await render(<DashboardView profile={profile} onProfileChange={onProfileChange} />)
    const backup = { profile: { ...profile, name: 'Restored' }, statuses: { [directories[0].id]: 'approved', 'not-a-directory': 'submitted' } }
    await pickFile(c, JSON.stringify(backup))
    expect(onProfileChange).toHaveBeenCalledWith(expect.objectContaining({ name: 'Restored' }))
    expect(JSON.parse(localStorage.getItem('launchlist_statuses')!)).toEqual({ [directories[0].id]: 'approved' })
    expect(JSON.parse(localStorage.getItem('launchlist_profile')!).name).toBe('Restored')
    expect(c.textContent).toContain('Backup imported')
    expect(c.textContent).toContain('1 unknown entry was skipped')
  })

  it('explains a wrong file and changes nothing', async () => {
    const onProfileChange = vi.fn()
    const c = await render(<DashboardView profile={profile} onProfileChange={onProfileChange} />)
    await pickFile(c, 'hello')
    expect(c.textContent).toContain('not a LaunchList backup')
    expect(onProfileChange).not.toHaveBeenCalled()
  })
})

describe('parseBackup', () => {
  const ids = new Set(['a', 'b'])
  it('keeps only known fields, ids and statuses', () => {
    const r = parseBackup(JSON.stringify({ profile: { name: 'X', url: 'https://x.io', evil: '<script>', tagline: 5 }, statuses: { a: 'submitted', b: 'done', c: 'approved' } }), ids)
    expect('error' in r).toBe(false)
    if ('error' in r) return
    expect(r.profile.name).toBe('X')
    expect(r.profile.tagline).toBe('')
    expect((r.profile as any).evil).toBeUndefined()
    expect(r.statuses).toEqual({ a: 'submitted' })
    expect(r.skipped).toBe(2)
  })
  it('rejects files without a profile', () => {
    expect('error' in parseBackup('{}', ids)).toBe(true)
    expect('error' in parseBackup('[1,2]', ids)).toBe(true)
  })
})

describe('Dashboard page first-run guidance', () => {
  it('welcomes people arriving from the home page form', async () => {
    localStorage.setItem('launchlist_profile', JSON.stringify(profile))
    window.history.replaceState(null, '', '/dashboard?welcome=1')
    const c = await render(<DashboardPage />)
    expect(c.textContent).toContain('Profile saved. Your links are ready')
    expect(window.location.search).toBe('')
  })

  it('tells new visitors this is step 1 of 2', async () => {
    const c = await render(<DashboardPage />)
    expect(c.textContent).toContain('Step 1 of 2')
  })
})
