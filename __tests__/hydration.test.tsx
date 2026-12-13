import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act } from 'react-dom/test-utils'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import DashboardPage from '../app/dashboard/page'
import { HomeProfileSection, WelcomeBack } from '../components/home-client'
import { Header } from '../components/header'
import { Footer } from '../components/footer'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
Element.prototype.scrollIntoView = vi.fn()
vi.mock('next/link', () => ({ default: ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a> }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

const savedProfile = { name: 'Acme', url: 'https://acme.io', tagline: 'Fast stuff', description: 'Acme makes analytics simple for small teams.' }

let errors: ReturnType<typeof vi.spyOn>
beforeEach(() => { localStorage.clear(); document.body.innerHTML = ''; errors = vi.spyOn(console, 'error').mockImplementation(() => {}) })
afterEach(() => { errors.mockRestore() })

// Server HTML never sees localStorage; the browser does. A returning visitor must not cause a
// hydration mismatch, so everything that depends on localStorage has to wait for an effect.
async function hydrate(el: React.ReactElement) {
  const html = renderToString(el)
  localStorage.setItem('launchlist_profile', JSON.stringify(savedProfile))
  localStorage.setItem('launchlist_paid', 'true')
  const div = document.createElement('div')
  div.innerHTML = html
  document.body.appendChild(div)
  await act(async () => { hydrateRoot(div, el) })
  const messages = errors.mock.calls.map(c => String(c[0])).filter(m => !m.includes('ReactDOMTestUtils.act'))
  return { div, messages }
}

describe('hydration for a returning visitor', () => {
  for (const [name, el] of [
    ['dashboard page', <DashboardPage key="d" />],
    ['home profile section', <HomeProfileSection key="h" totalDirectories={107} />],
    ['welcome back banner', <WelcomeBack key="w" />],
    ['header', <Header key="hd" />],
    ['footer', <Footer key="f" />],
  ] as const) {
    it(`${name} hydrates without warnings`, async () => {
      const { messages } = await hydrate(el)
      expect(messages).toEqual([])
    })
  }

  it('shows saved data after hydration', async () => {
    const { div } = await hydrate(<WelcomeBack />)
    expect(div.textContent).toContain('Acme')
  })
})
