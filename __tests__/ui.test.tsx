import { describe, it, expect, beforeEach, vi } from 'vitest'
import { act } from 'react-dom/test-utils'
import { createRoot } from 'react-dom/client'
import { DashboardView } from '../components/dashboard'
import { ProfileForm } from '../components/profile-form'
import { directories, totalDirectories } from '../lib/directories'
import { FREE_DIRECTORY_LIMIT, withProfileDefaults } from '../lib/utils'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
Element.prototype.scrollIntoView = vi.fn() // not implemented in jsdom
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }))

const profile = withProfileDefaults({ name: 'Acme', url: 'https://acme.io', tagline: 'Fast stuff', description: 'Acme makes analytics simple for small teams.' })

function render(el: React.ReactElement) {
  const div = document.createElement('div')
  document.body.appendChild(div)
  const root = createRoot(div)
  act(() => { root.render(el) })
  return div
}
const buttons = (c: HTMLElement, text: string) => Array.from(c.querySelectorAll('button')).filter(b => b.textContent?.includes(text))

beforeEach(() => { localStorage.clear(); document.body.innerHTML = '' })

describe('ProfileForm', () => {
  it('starts empty for a new user instead of LaunchList\'s own details', () => {
    const c = render(<ProfileForm onSubmit={() => {}} />)
    expect((c.querySelector('#name') as HTMLInputElement).value).toBe('')
    expect((c.querySelector('#url') as HTMLInputElement).value).toBe('')
  })

  it('does not save an empty profile and shows a clear message', () => {
    const onSubmit = vi.fn()
    const c = render(<ProfileForm onSubmit={onSubmit} />)
    act(() => { buttons(c, 'Save')[0].click() })
    expect(onSubmit).not.toHaveBeenCalled()
    expect(c.textContent).toContain('Product name required')
    expect(c.textContent).toContain('Please fix the highlighted fields')
  })
})

describe('DashboardView free plan', () => {
  it('locks every directory after the first 5 for free users', () => {
    const c = render(<DashboardView profile={profile} />)
    const unlockOverlays = buttons(c, 'Unlock $69')
    expect(unlockOverlays.length).toBe(totalDirectories - FREE_DIRECTORY_LIMIT)
    expect(c.textContent).not.toContain('Simulate')
  })

  it('Bulk Open only opens unlocked links', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue({} as Window)
    const c = render(<DashboardView profile={profile} />)
    act(() => { buttons(c, 'Bulk Open')[0].click() })
    const freePrefill = directories.slice(0, FREE_DIRECTORY_LIMIT).filter(d => d.type === 'prefill')
    expect(open).toHaveBeenCalledTimes(freePrefill.length)
    for (const call of open.mock.calls) expect(freePrefill.some(d => String(call[0]).startsWith(d.submitUrl))).toBe(true)
    open.mockRestore()
  })

  it('tells the user when pop-ups were blocked', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    const c = render(<DashboardView profile={profile} />)
    act(() => { buttons(c, 'Bulk Open')[0].click() })
    expect(c.textContent).toContain('blocked')
    open.mockRestore()
  })

  it('unlocks everything for paid users', () => {
    localStorage.setItem('launchlist_paid', 'true')
    const c = render(<DashboardView profile={profile} />)
    expect(buttons(c, 'Unlock $69').length).toBe(0)
  })
})

describe('Paywall dialog', () => {
  it('opens as an accessible dialog and closes with Escape', () => {
    const c = render(<DashboardView profile={profile} />)
    act(() => { buttons(c, 'Unlock all')[0].click() })
    const dialog = c.querySelector('[role="dialog"]') as HTMLElement
    expect(dialog).toBeTruthy()
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)?.textContent).toContain('Unlock all')
    expect(dialog.contains(document.activeElement)).toBe(true)
    act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })) })
    expect(c.querySelector('[role="dialog"]')).toBeNull()
  })

  it('has a labelled close button', () => {
    const c = render(<DashboardView profile={profile} />)
    act(() => { buttons(c, 'Unlock all')[0].click() })
    const close = c.querySelector('[role="dialog"] button[aria-label="Close"]') as HTMLButtonElement
    act(() => { close.click() })
    expect(c.querySelector('[role="dialog"]')).toBeNull()
  })
})

describe('Dashboard controls have accessible names', () => {
  it('labels the search box and every select', () => {
    const c = render(<DashboardView profile={profile} />)
    for (const el of Array.from(c.querySelectorAll('select, input'))) {
      expect(el.getAttribute('aria-label') || el.id, el.outerHTML.slice(0, 80)).toBeTruthy()
    }
  })
})

describe('Status tracking', () => {
  it('saves each change and keeps earlier ones', () => {
    const c = render(<DashboardView profile={profile} />)
    const selects = () => Array.from(c.querySelectorAll('select[aria-label^="Status for"]')) as HTMLSelectElement[]
    const change = (el: HTMLSelectElement, value: string) => act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')!.set!
      setter.call(el, value)
      el.dispatchEvent(new Event('change', { bubbles: true }))
    })
    change(selects()[0], 'submitted')
    change(selects()[1], 'approved')
    const saved = JSON.parse(localStorage.getItem('launchlist_statuses')!)
    expect(saved[directories[0].id]).toBe('submitted')
    expect(saved[directories[1].id]).toBe('approved')
    expect(selects()[0].value).toBe('submitted')
  })
})
