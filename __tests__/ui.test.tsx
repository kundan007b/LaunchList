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
